import { GatewayOutcome, type GatewayEvent } from '../../domain/payment-gateway';
import type { MercyPayPayment, MercyPaySession } from './mercypay.schema';
import { PaymentStatus, SessionStatus } from './mercypay-vocabulary';

// The event types are NotchPay's words: the admin queries read them.
const EVENTS = {
  [GatewayOutcome.SUCCEEDED]: 'payment.complete',
  [GatewayOutcome.FAILED]: 'payment.failed',
  [GatewayOutcome.IGNORED]: 'payment.pending',
};
const MOVING: PaymentStatus[] = [PaymentStatus.PENDING, PaymentStatus.PROCESSING];
const LOST: PaymentStatus[] = [PaymentStatus.FAILED, PaymentStatus.CANCELED, PaymentStatus.EXPIRED];
const CLOSED: SessionStatus[] = [SessionStatus.EXPIRED, SessionStatus.CANCELLED];

export function paymentEvent(payment: MercyPayPayment): GatewayEvent {
  const { id, checkout_session, metadata } = payment;
  const references = [id, checkout_session, metadata?.reference];
  return event(payment, outcomeOfPayment(payment.status), references);
}

// A card page: its own amount is what we asked, whatever currency the card was charged in.
export function sessionEvent(session: MercyPaySession): GatewayEvent {
  const { id, payment, metadata } = session;
  return event(session, outcomeOfSession(session), [id, payment?.id, metadata?.reference]);
}

// An event about no payment we can read: acknowledged, and it touches nothing.
export function ignoredEvent(id: string, type: string): GatewayEvent {
  return {
    id,
    type,
    outcome: GatewayOutcome.IGNORED,
    references: [],
    amount: null,
    currency: null,
    occurredAt: new Date(),
    payload: { type },
  };
}

function outcomeOfPayment(status: PaymentStatus): GatewayOutcome {
  if (status === PaymentStatus.SUCCEEDED) return GatewayOutcome.SUCCEEDED;
  return LOST.includes(status) ? GatewayOutcome.FAILED : GatewayOutcome.IGNORED;
}

// A refused card does not end the page: the payer can try another one there until it expires. A payment still moving
// when the page expires may succeed.
function outcomeOfSession({ status, payment }: MercyPaySession): GatewayOutcome {
  if (payment?.status === PaymentStatus.SUCCEEDED) return GatewayOutcome.SUCCEEDED;
  if (payment && MOVING.includes(payment.status)) return GatewayOutcome.IGNORED;
  return CLOSED.includes(status) ? GatewayOutcome.FAILED : GatewayOutcome.IGNORED;
}

// The id changes only with the payment's state, so that asking again records nothing new.
function event(
  source: MercyPayPayment | MercyPaySession,
  outcome: GatewayOutcome,
  references: (string | null | undefined)[],
): GatewayEvent {
  return {
    id: `mercypay:${source.id}:${outcome}`,
    type: EVENTS[outcome],
    outcome,
    references: references.filter((reference): reference is string => Boolean(reference)),
    amount: String(source.amount),
    currency: source.currency,
    occurredAt: new Date(),
    payload: source,
  };
}
