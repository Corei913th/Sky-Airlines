import { ERROR_CODE, PaymentMethod } from '@sky-airlines/contracts';
import { BadGatewayException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { z } from 'zod';
import { ENV } from '@/config/env';
import { frontendUrl } from '@/config/frontend-url';
import { PaymentGateway } from '../../domain/payment-gateway';
import type {
  GatewayEvent,
  GatewayPayment,
  MobileMoneyPayer,
  NewGatewayPayment,
  StartedGatewayPayment,
} from '../../domain/payment-gateway';
import { campayCharge, campayPhone } from './campay-demo';
import { CamPayClient, type CamPayRefusal } from './campay.client';
import { toGatewayEvent } from './campay-event.mapper';

const DESCRIPTION = 'Sky Airlines flight booking';
const LOCAL_HOSTS = ['localhost', '127.0.0.1'];
// CamPay's error codes about the payer's number. Its other refusals of a charge are about the amount.
const PHONE_ERROR_CODES = ['ER101', 'ER102'];

const linkResponse = z.object({ link: z.url(), reference: z.string() });
const collectResponse = z.object({ reference: z.string() });
const callback = z.object({ reference: z.string(), signature: z.string() });

/** CamPay's hosted page for cards, a direct prompt on the phone for mobile money. */
@Injectable()
export class CamPayGateway extends PaymentGateway {
  private readonly jwt = new JwtService();

  constructor(private readonly client: CamPayClient) {
    super();
  }

  async initialize(payment: NewGatewayPayment): Promise<GatewayPayment> {
    // Nothing to open for mobile money: CamPay names the payment when the phone is charged.
    if (payment.method === PaymentMethod.MOBILE_MONEY) {
      return { providerReference: payment.reference, authorizationUrl: null };
    }
    const body = await this.client.post('/get_payment_link/', {
      ...fields(payment),
      email: payment.email,
      ...returnUrls(frontendUrl(`/payment/return/${payment.bookingId}`)),
      payment_options: 'CARD',
    });
    const { link, reference } = read(linkResponse, body);
    return { providerReference: reference, authorizationUrl: link };
  }

  async charge(payment: StartedGatewayPayment, payer: MobileMoneyPayer): Promise<string> {
    const body = await this.client.post(
      '/collect/',
      { ...fields(payment), from: campayPhone(payer).replace('+', '') },
      refusedByCollect,
    );
    return read(collectResponse, body).reference;
  }

  async retrieve(providerReference: string): Promise<GatewayEvent | null> {
    const body = await this.client.get(`/transaction/${encodeURIComponent(providerReference)}/`);
    // Only a 404 means "unknown": an answer we cannot read may be about money CamPay holds.
    return body === null ? null : (toGatewayEvent(body) ?? unreadable());
  }

  // The token does not cover the body's fields, so they are not believed: only the reference is used, to ask CamPay.
  async readWebhook(rawBody: Buffer): Promise<GatewayEvent | null> {
    const notice = parse(rawBody);
    if (!notice || !this.signed(notice.signature)) return null;
    return this.retrieve(notice.reference);
  }

  private signed(token: string): boolean {
    if (!ENV.CAMPAY_WEBHOOK_KEY) return false;
    try {
      this.jwt.verify(token, { secret: ENV.CAMPAY_WEBHOOK_KEY, algorithms: ['HS256'] });
      return true;
    } catch {
      return false;
    }
  }
}

function fields(payment: NewGatewayPayment): Record<string, string> {
  return {
    ...campayCharge(payment.amount.amount, DESCRIPTION),
    currency: payment.amount.currency,
    external_reference: payment.reference,
  };
}

// CamPay's firewall blocks a request naming a local address: in development the payer comes back by hand.
function returnUrls(back: string): Record<string, string> {
  if (LOCAL_HOSTS.includes(new URL(back).hostname)) return {};
  return { redirect_url: back, failure_redirect_url: back };
}

function refusedByCollect(refusal: CamPayRefusal): string[] {
  return PHONE_ERROR_CODES.includes(refusal.error_code ?? '') ? ['phone'] : ['amount'];
}

function parse(rawBody: Buffer) {
  try {
    return callback.safeParse(JSON.parse(rawBody.toString('utf8'))).data ?? null;
  } catch {
    return null;
  }
}

function read<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  return parsed.success ? parsed.data : unreadable();
}

function unreadable(): never {
  throw new BadGatewayException({
    message: 'Payment provider unavailable',
    data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
  });
}
