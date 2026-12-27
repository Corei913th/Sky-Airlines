import { ERROR_CODE } from '@sky-airlines/contracts';
import {
  BadGatewayException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import axios from 'axios';
import { z } from 'zod';
import { ENV } from '@/config/env';
import { frontendUrl } from '@/config/frontend-url';
import { LoggerService } from '@/infrastructure/logger/logger';
import { PaymentGateway } from '../../domain/payment-gateway';
import type {
  GatewayEvent,
  GatewayPayment,
  MobileMoneyPayer,
  NewGatewayPayment,
  StartedGatewayPayment,
} from '../../domain/payment-gateway';
import { toGatewayEvent } from './notchpay-event.mapper';
import { isValidNotchPaySignature } from './notchpay-signature';
import { MobileMoneyOperator } from '@sky-airlines/contracts';

// NotchPay's answers usually take 2 to 4 seconds, and now and then more than 20: a shorter limit fails payments that would have worked.
const TIMEOUT_MS = 30_000;

const CHANNELS = { MTN: 'cm.mtn', ORANGE: 'cm.orange' } as const;

// NotchPay prefixes every sandbox public key with pk_test; live keys never carry it.
const SANDBOX_KEY_PREFIX = 'pk_test';

const initializeResponse = z.object({
  authorization_url: z.url(),
  transaction: z.object({ reference: z.string() }).optional(),
});

/** NotchPay's hosted page takes cards and mobile money; a test key (`pk_test…`) is what makes it a sandbox. */
@Injectable()
export class NotchPayGateway extends PaymentGateway {
  constructor(private readonly logger: LoggerService) {
    super();
  }

  async initialize(payment: NewGatewayPayment): Promise<GatewayPayment> {
    if (!ENV.NOTCHPAY_PUBLIC_KEY)
      throw new ServiceUnavailableException({
        message: 'Payments are not available',
        data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
      });

    const body = await this.post({
      // Amounts are in the currency's major unit; the platform charges in the FCFA, which has no minor unit.
      amount: Number(payment.amount.amount),
      currency: payment.amount.currency,
      reference: payment.reference,
      email: payment.email,
      description: 'Sky Airlines flight booking',
      callback: frontendUrl(`/payment/return/${payment.bookingId}`),
    });

    const parsed = initializeResponse.safeParse(body);
    if (!parsed.success) {
      this.logger.error('NotchPay answered without a payment page', undefined, {
        issues: parsed.error.issues.length,
      });
      throw new BadGatewayException({
        message: 'Payment provider unavailable',
        data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
      });
    }
    return {
      providerReference: parsed.data.transaction?.reference ?? payment.reference,
      authorizationUrl: parsed.data.authorization_url,
    };
  }

  // Its card page is visited, not embedded: there is no way back from ours to close it.
  close(_providerReference: string): Promise<boolean> {
    return Promise.resolve(false);
  }

  async charge(
    { providerReference }: StartedGatewayPayment,
    payer: MobileMoneyPayer,
  ): Promise<string> {
    if (!ENV.NOTCHPAY_PUBLIC_KEY)
      throw new ServiceUnavailableException({
        message: 'Payments are not available',
        data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
      });

    const sandboxPhone =
      payer.operator === MobileMoneyOperator.MTN
        ? ENV.NOTCHPAY_SANDBOX_MTN_PHONE
        : ENV.NOTCHPAY_SANDBOX_ORANGE_PHONE;
    const phone =
      sandboxPhone && ENV.NOTCHPAY_PUBLIC_KEY.startsWith(SANDBOX_KEY_PREFIX)
        ? sandboxPhone
        : payer.phone;

    // The payment is named by NotchPay's own reference here: ours is unknown to this endpoint (404).
    await this.call(() =>
      axios.post<unknown>(
        `${ENV.NOTCHPAY_BASE_URL}/payments/${encodeURIComponent(providerReference)}`,
        { channel: CHANNELS[payer.operator], data: { phone } },
        { headers: this.headers(), timeout: TIMEOUT_MS },
      ),
    );
    return providerReference;
  }

  async retrieve(providerReference: string): Promise<GatewayEvent | null> {
    if (!ENV.NOTCHPAY_PUBLIC_KEY)
      throw new ServiceUnavailableException({
        message: 'Payments are not available',
        data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
      });

    const url = `${ENV.NOTCHPAY_BASE_URL}/payments/${encodeURIComponent(providerReference)}`;
    const body = await this.call(() =>
      axios.get<unknown>(url, { headers: this.headers(), timeout: TIMEOUT_MS }),
    );

    const { transaction } = (body ?? {}) as {
      transaction?: { status?: string; created_at?: string };
    };
    if (body === null) return null;
    // Not a 404, yet unreadable: it may be about money the provider holds.
    if (!transaction?.status) {
      throw new BadGatewayException({
        message: 'Payment provider unavailable',
        data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
      });
    }
    // The id changes with the state, so that asking again while nothing happened records nothing new.
    return toGatewayEvent({
      id: `poll:${providerReference}:${transaction.status}`,
      type: `payment.${transaction.status}`,
      created_at: transaction.created_at,
      data: transaction,
    });
  }

  readWebhook(rawBody: Buffer, signature: string | undefined): Promise<GatewayEvent | null> {
    return Promise.resolve(this.signedEvent(rawBody, signature));
  }

  private signedEvent(rawBody: Buffer, signature: string | undefined): GatewayEvent | null {
    if (!isValidNotchPaySignature(rawBody, signature, ENV.NOTCHPAY_WEBHOOK_HASH)) return null;

    try {
      return toGatewayEvent(JSON.parse(rawBody.toString('utf8')));
    } catch {
      return null;
    }
  }

  private headers() {
    return { Authorization: ENV.NOTCHPAY_PUBLIC_KEY };
  }

  private post(payload: Record<string, unknown>): Promise<unknown> {
    return this.call(() =>
      axios.post<unknown>(`${ENV.NOTCHPAY_BASE_URL}/payments`, payload, {
        headers: this.headers(),
        timeout: TIMEOUT_MS,
      }),
    );
  }

  // `null` for a payment the provider does not know (404). A request it rejects as invalid (400, 422: a wrong phone number) is a 422, and the log
  // keeps its reason. Any other failure (network, timeout, 5xx) is one 502. The log never holds the payer's data.
  private async call(request: () => Promise<{ data: unknown }>): Promise<unknown> {
    try {
      return (await request()).data;
    } catch (error) {
      const response = axios.isAxiosError(error) ? error.response : undefined;
      const status = response?.status;
      if (status === HttpStatus.NOT_FOUND) return null;
      if (status === HttpStatus.BAD_REQUEST || status === HttpStatus.UNPROCESSABLE_ENTITY) {
        const reason = (response?.data as { message?: unknown } | undefined)?.message;
        this.logger.warn('NotchPay refused the request', { status, reason });
        const fields = Object.keys(
          (response?.data as { errors?: Record<string, unknown> } | undefined)?.errors ?? {},
        );
        throw new UnprocessableEntityException({
          message: 'The payment provider refused the request',
          data: { code: 'PROVIDER_REFUSED', fields },
        });
      }
      this.logger.error(
        'NotchPay request failed',
        error instanceof Error ? error.stack : undefined,
        { cause: error instanceof Error ? error.message : String(error) },
      );
      throw new BadGatewayException({
        message: 'Payment provider unavailable',
        data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
      });
    }
  }
}
