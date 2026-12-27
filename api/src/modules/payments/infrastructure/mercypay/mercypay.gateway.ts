import { PaymentMethod } from '@sky-airlines/contracts';
import { Injectable } from '@nestjs/common';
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
import { readAnswer, readNotice } from './mercypay-answer';
import { ignoredEvent, paymentEvent, sessionEvent } from './mercypay-event.mapper';
import { toChargeRequest, toSessionRequest } from './mercypay-request.mapper';
import { isSignedByMercyPay } from './mercypay-signature';
import { PAYMENT_EVENT_PREFIXES, SESSION_PREFIX } from './mercypay-vocabulary';
import { MercyPayClient } from './mercypay.client';
import {
  paymentCreatedSchema,
  paymentSchema,
  sessionCreatedSchema,
  sessionSchema,
  webhookSchema,
} from './mercypay.schema';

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
    const request = toSessionRequest(payment, frontendUrl(`/payment/return/${payment.bookingId}`));
    const body = await this.client.post('/checkout_sessions', request, payment.reference);
    const { id, checkout_url } = readAnswer(sessionCreatedSchema, body).data;
    return { providerReference: id, authorizationUrl: checkout_url };
  }

  async charge(payment: StartedGatewayPayment, payer: MobileMoneyPayer): Promise<string> {
    const request = toChargeRequest(payment, payer);
    const body = await this.client.post('/payments', request, payment.reference);
    return readAnswer(paymentCreatedSchema, body).data.id;
  }

  async retrieve(providerReference: string): Promise<GatewayEvent | null> {
    const isSession = providerReference.startsWith(SESSION_PREFIX);
    const path = isSession ? '/checkout_sessions/' : '/payments/';
    const body = await this.client.get(path + encodeURIComponent(providerReference));
    if (body === null) return null;
    return isSession
      ? sessionEvent(readAnswer(sessionSchema, body).data)
      : paymentEvent(readAnswer(paymentSchema, body).data);
  }

  // The signed body only says which payment moved: its state is asked, so that one reading path decides.
  async readWebhook(rawBody: Buffer, signature: string | undefined): Promise<GatewayEvent | null> {
    if (!isSignedByMercyPay(rawBody, signature ?? '', ENV.MERCYPAY_WEBHOOK_SECRET)) return null;
    const notice = readNotice(webhookSchema, rawBody);
    if (!notice) return null;
    const reference = notice.data.checkout_session ?? notice.data.id;
    const aboutPayment = PAYMENT_EVENT_PREFIXES.some((prefix) => notice.type.startsWith(prefix));
    // Signed, so acknowledged even when there is nothing to read: a refusal would disable the address.
    const event = aboutPayment && reference ? await this.retrieve(reference) : null;
    return event ?? ignoredEvent(notice.id, notice.type);
  }
}
