import type { Money } from '../../flights/domain/flight-offer';

/** How the payer pays: on the provider's hosted page (card, or mobile money), or by mobile money charged directly, with no page. */
export type PayMethod = 'CARD' | 'MOBILE_MONEY';

/** What the payer does next: goes to the page, or confirms on their phone. */
export interface PayStarted {
  action: 'REDIRECT' | 'CONFIRM_ON_PHONE';
  /** Set only for `REDIRECT`. */
  authorizationUrl: string | null;
}

/** An attempt to pay a booking, as the payer's request sees it. */
export interface StartedAttempt {
  id: string;
  reference: string;
  method: PayMethod;
  /** `null` until the gateway has answered. */
  authorizationUrl: string | null;
  /** `false` when the attempt was already under way. */
  created: boolean;
}

/** An attempt, as a webhook finds it. */
export interface AttemptToSettle {
  id: string;
  paymentId: string;
  bookingId: string;
  /** What the payer owes. */
  amount: Money;
}
