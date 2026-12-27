import type { Money } from '../../flights/domain/flight-offer';
import type { MobileMoneyOperator } from '@sky-airlines/contracts';
import type { PayMethod } from './payment-attempt';

export interface NewGatewayPayment {
  /** Ours, unique per attempt: the gateway echoes it back on its webhook. */
  reference: string;
  /** The booking being paid: the payer is sent back to its page. */
  bookingId: string;
  amount: Money;
  /** Who pays; the gateway sends the receipt there. */
  email: string;
  /** Absent when the account has no name: the gateway's form then asks for it. */
  name?: string;
  method: PayMethod;
}

export interface GatewayPayment {
  /** The gateway's own identifier of the payment. */
  providerReference: string;
  /** The gateway's page for this payment: the payer is sent to it, or it is shown inside ours; `null` when they pay without leaving (mobile money, some gateways). */
  authorizationUrl: string | null;
}

export interface StartedGatewayPayment extends NewGatewayPayment {
  providerReference: string;
}

/** A mobile-money account to charge directly. */
export interface MobileMoneyPayer {
  operator: MobileMoneyOperator;
  /** International format, e.g. `+237670000000`. */
  phone: string;
}

/** What a webhook means for us: the payment went through, it will not, or it is not worth acting on. */
export const GatewayOutcome = {
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
  IGNORED: 'ignored',
} as const;
export type GatewayOutcome = (typeof GatewayOutcome)[keyof typeof GatewayOutcome];

export interface GatewayEvent {
  /** Identifies the event, so that one delivered twice is processed once. */
  id: string;
  type: string;
  outcome: GatewayOutcome;
  /** Every reference the event carries (ours, and the gateway's own): empty when the event is not about a payment. */
  references: string[];
  amount: string | null;
  currency: string | null;
  occurredAt: Date;
  payload: unknown;
}

/** The payment provider. The application never sees which one answers. */
export abstract class PaymentGateway {
  /**
   * Starts a payment. Nothing is paid yet: the outcome comes later, on a webhook.
   *
   * @param payment The attempt's reference, the amount and the payer.
   * @returns {Promise<GatewayPayment>} The gateway's reference and page.
   * @throws {ServiceUnavailableException} When payments are not configured.
   * @throws {BadGatewayException} When the provider is unreachable or refuses the request.
   */
  abstract initialize(payment: NewGatewayPayment): Promise<GatewayPayment>;

  /**
   * Charges a mobile-money account for a payment that was started: the payer gets a prompt on their phone and confirms it there. Nothing is paid
   * yet: the outcome comes later, on a webhook or when it is asked for.
   *
   * @param payment The payment, with the reference `initialize` gave.
   * @param payer The account to charge.
   * @returns {Promise<string>} The provider's reference from now on: some only name a payment once it is charged.
   * @throws {UnprocessableEntityException} When the provider refuses the charge (an invalid number): nothing was asked of the payer.
   * @throws {ServiceUnavailableException} When the provider did not accept the request at all: nothing was asked of the payer.
   * @throws {BadGatewayException} When the outcome is unknown: the payer may have been asked.
   */
  abstract charge(payment: StartedGatewayPayment, payer: MobileMoneyPayer): Promise<string>;

  /**
   * Closes the provider's page of a payment, so that nobody pays on it any more. Best effort: a payment already under way is not
   * stopped, so ask {@link retrieve} what became of it.
   *
   * @param providerReference The provider's own reference of the payment.
   * @returns {Promise<boolean>} `false` when this payment has no page that can be closed: nothing was asked.
   * @throws {ServiceUnavailableException} When the provider did not accept the request at all.
   */
  abstract close(providerReference: string): Promise<boolean>;

  /**
   * Asks the provider where a payment stands, for when its webhook was lost. The answer is an event like a webhook's, with an id that
   * changes only when the payment's state does.
   *
   * @param providerReference The provider's own reference of the payment.
   * @returns {Promise<GatewayEvent | null>} The payment's current state, or `null` when the provider does not know it.
   * @throws {BadGatewayException} When the provider is unreachable or fails.
   */
  abstract retrieve(providerReference: string): Promise<GatewayEvent | null>;

  /**
   * Checks a webhook's signature and reads it. The event may be asked from the provider rather than taken from the body.
   *
   * @param rawBody The exact bytes received, before any parsing.
   * @param signature The value of the provider's signature header, if any.
   * @returns {Promise<GatewayEvent | null>} The event, or `null` when the signature is wrong or the body unreadable.
   */
  abstract readWebhook(
    rawBody: Buffer,
    signature: string | undefined,
  ): Promise<GatewayEvent | null>;
}
