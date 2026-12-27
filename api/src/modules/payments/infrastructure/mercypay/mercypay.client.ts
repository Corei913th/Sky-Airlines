import { ERROR_CODE, PAYMENT_ERROR } from '@sky-airlines/contracts';
import {
  BadGatewayException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import axios from 'axios';
import { ENV } from '@/config/env';
import { LoggerService } from '@/infrastructure/logger/logger';

const BASE_URL = 'https://mercy-pay.com/api/v1';
const TIMEOUT_MS = 30_000;
const SERVER_ERROR: number = HttpStatus.INTERNAL_SERVER_ERROR;
// The statuses that say the request was rejected as it is: nothing was done.
const REFUSALS: number[] = [HttpStatus.BAD_REQUEST, HttpStatus.UNPROCESSABLE_ENTITY];
// The request never reached the payment: our key, our rights or our rate.
const NOT_ACCEPTED: number[] = [
  HttpStatus.UNAUTHORIZED,
  HttpStatus.FORBIDDEN,
  HttpStatus.TOO_MANY_REQUESTS,
];

interface MercyPayError {
  error?: { code?: string; errors?: Record<string, unknown> };
}

/** The HTTP calls to Mercy Pay, authenticated by the secret key (sandbox and live share the address). */
@Injectable()
export class MercyPayClient {
  constructor(private readonly logger: LoggerService) {}

  // `null` for what Mercy Pay does not know (404).
  get(path: string): Promise<unknown> {
    return this.call(() => axios.get<unknown>(BASE_URL + path, this.options()));
  }

  // The same key sent twice creates one payment, so an unknown outcome is asked once more: it gives back the payment's name.
  post(path: string, body: object, idempotencyKey: string): Promise<unknown> {
    const send = () => axios.post<unknown>(BASE_URL + path, body, this.options(idempotencyKey));
    return this.call(() =>
      send().catch((error: unknown) => (isUnknown(error) ? send() : reject(error))),
    );
  }

  private options(idempotencyKey?: string) {
    if (!ENV.MERCYPAY_SECRET_KEY) {
      throw unavailable();
    }
    return {
      headers: {
        Authorization: `Bearer ${ENV.MERCYPAY_SECRET_KEY}`,
        ...(idempotencyKey && { 'Idempotency-Key': idempotencyKey }),
      },
      timeout: TIMEOUT_MS,
    };
  }

  // The log keeps Mercy Pay's error code and never its message, which may quote the payer's data.
  private async call(request: () => Promise<{ data: unknown }>): Promise<unknown> {
    try {
      return (await request()).data;
    } catch (error) {
      if (!axios.isAxiosError(error)) throw error;
      const status = error.response?.status;
      if (status === HttpStatus.NOT_FOUND) return null;
      const refusal = (error.response?.data as MercyPayError | undefined)?.error;
      this.logger.warn('Mercy Pay request failed', { status, reason: refusal?.code });
      if (status && NOT_ACCEPTED.includes(status)) throw unavailable();
      if (status && REFUSALS.includes(status)) {
        const fields = refusal?.errors?.phone ? ['phone'] : ['amount'];
        throw new UnprocessableEntityException({
          message: 'The payment provider refused the request',
          data: { code: PAYMENT_ERROR.PROVIDER_REFUSED, fields },
        });
      }
      throw new BadGatewayException({
        message: 'Payment provider unavailable',
        data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
      });
    }
  }
}

// No answer, or a server error: the payment may or may not exist.
function isUnknown(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  return (error.response?.status ?? Infinity) >= SERVER_ERROR;
}

function reject(error: unknown): never {
  throw error;
}

function unavailable(): ServiceUnavailableException {
  return new ServiceUnavailableException({
    message: 'Payments are not available',
    data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
  });
}
