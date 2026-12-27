import { MobileMoneyOperator, PaymentMethod } from '@sky-airlines/contracts';
import { Injectable } from '@nestjs/common';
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
import { ignored, paymentEvent, sessionEvent } from './mercypay-event.mapper';
import { isSignedByMercyPay } from './mercypay-signature';
import { MercyPayClient } from './mercypay.client';
import { parseBody, read, unreadable } from '../provider-answer';

const DESCRIPTION = 'Sky Airlines';
const COUNTRY = 'CMR';
const SESSION_PREFIX = 'cs_';
const PROVIDERS = {
  [MobileMoneyOperator.MTN]: 'MTN_MOMO_CMR',
  [MobileMoneyOperator.ORANGE]: 'ORANGE_CMR',
};

const sessionResponse = z.object({ data: z.object({ id: z.string(), checkout_url: z.url() }) });
const paymentResponse = z.object({ data: z.object({ id: z.string() }) });
// Payments name their checkout session, if any; every other event is about something else.
const webhook = z.object({
  id: z.string(),
  type: z.string(),
  data: z.object({ id: z.string().optional(), checkout_session: z.string().nullish() }),
});
const PAYMENT_EVENT_PREFIXES = ['payment.', 'checkout_session.'];

/** Mercy Pay's hosted page for cards, a direct prompt on the phone for mobile money. */
@Injectable()
export class MercyPayGateway extends PaymentGateway {
  constructor(private readonly client: MercyPayClient) {
    super();
  }

  async initialize(payment: NewGatewayPayment): Promise<GatewayPayment> {
    // Nothing to open for mobile money: Mercy Pay names the payment when the phone is charged.
    if (payment.method === PaymentMethod.MOBILE_MONEY) {
      return { providerReference: payment.reference, authorizationUrl: null };
    }
    const back = frontendUrl(`/payment/return/${payment.bookingId}`);
    const body = await this.client.post(
      '/checkout_sessions',
      {
        ...fields(payment),
        payment_method_types: ['card'],
        success_url: back,
        cancel_url: back,
      },
      payment.reference,
    );
    const { id, checkout_url } = read(sessionResponse, body).data;
    return { providerReference: id, authorizationUrl: checkout_url };
  }

  async charge(payment: StartedGatewayPayment, payer: MobileMoneyPayer): Promise<string> {
    const body = await this.client.post(
      '/payments',
      {
        ...fields(payment),
        payment_method: 'mobile_money',
        country: COUNTRY,
        provider: PROVIDERS[payer.operator],
        phone: payer.phone.replace('+', ''),
      },
      payment.reference,
    );
    return read(paymentResponse, body).data.id;
  }

  async retrieve(providerReference: string): Promise<GatewayEvent | null> {
    const isSession = providerReference.startsWith(SESSION_PREFIX);
    const path = isSession ? '/checkout_sessions/' : '/payments/';
    const body = await this.client.get(path + encodeURIComponent(providerReference));
    if (body === null) return null;
    // An answer we cannot read may be about money Mercy Pay holds: never "unknown".
    return (isSession ? sessionEvent(body) : paymentEvent(body)) ?? unreadable();
  }

  // The signed body only says which payment moved: its state is asked, so that one reading path decides.
  async readWebhook(rawBody: Buffer, signature: string | undefined): Promise<GatewayEvent | null> {
    if (!isSignedByMercyPay(rawBody, signature ?? '', ENV.MERCYPAY_WEBHOOK_SECRET)) return null;
    const notice = parseBody(webhook, rawBody);
    if (!notice) return null;
    const reference = notice.data.checkout_session ?? notice.data.id;
    const aboutPayment = PAYMENT_EVENT_PREFIXES.some((prefix) => notice.type.startsWith(prefix));
    // Signed, so acknowledged even when there is nothing to read: a refusal would disable the address.
    const event = aboutPayment && reference ? await this.retrieve(reference) : null;
    return event ?? ignored(notice.id, notice.type);
  }
}

function fields(payment: NewGatewayPayment) {
  return {
    amount: Number(payment.amount.amount),
    currency: payment.amount.currency,
    description: DESCRIPTION,
    payer_email: payment.email,
    metadata: { reference: payment.reference },
  };
}
