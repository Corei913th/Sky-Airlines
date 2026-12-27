import { z } from 'zod';
import { GatewayOutcome, type GatewayEvent } from '../../domain/payment-gateway';

const PaymentStatus = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
  CANCELED: 'canceled',
  EXPIRED: 'expired',
  REFUNDED: 'refunded',
  DISPUTED: 'disputed',
} as const;

const SessionStatus = {
  CREATED: 'created',
  PENDING_PAYMENT: 'pending_payment',
  COMPLETED: 'completed',
  EXPIRED: 'expired',
  CANCELLED: 'cancelled',
} as const;

const metadata = z.object({ reference: z.string().optional() }).nullish();
const paymentSchema = z.object({
  id: z.string(),
  status: z.enum(PaymentStatus),
  amount: z.number(),
  currency: z.string(),
  checkout_session: z.string().nullish(),
  metadata,
});
const sessionSchema = z.object({
  id: z.string(),
  status: z.enum(SessionStatus),
  amount: z.number(),
  currency: z.string(),
  payment: z.object({ id: z.string(), status: z.enum(PaymentStatus) }).nullish(),
  metadata,
});

// The event types are NotchPay's words: the admin queries read them.
const EVENTS = {
  [GatewayOutcome.SUCCEEDED]: 'payment.complete',
  [GatewayOutcome.FAILED]: 'payment.failed',
  [GatewayOutcome.IGNORED]: 'payment.pending',
};

export function paymentEvent(body: unknown): GatewayEvent | null {
  const parsed = z.object({ data: paymentSchema }).safeParse(body);
  if (!parsed.success) return null;
  const { id, status, amount, currency, checkout_session, metadata } = parsed.data.data;
  const references = [id, checkout_session, metadata?.reference];
  return event(id, outcomeOfPayment(status), references, amount, currency, body);
}

// A card page: its own amount is what we asked, whatever currency the card was charged in.
export function sessionEvent(body: unknown): GatewayEvent | null {
  const parsed = z.object({ data: sessionSchema }).safeParse(body);
  if (!parsed.success) return null;
  const { id, status, amount, currency, payment, metadata } = parsed.data.data;
  const references = [id, payment?.id, metadata?.reference];
  return event(id, outcomeOfSession(status, payment?.status), references, amount, currency, body);
}

function outcomeOfPayment(status: string): GatewayOutcome {
  if (status === PaymentStatus.SUCCEEDED) return GatewayOutcome.SUCCEEDED;
  const over: string[] = [PaymentStatus.FAILED, PaymentStatus.CANCELED, PaymentStatus.EXPIRED];
  return over.includes(status) ? GatewayOutcome.FAILED : GatewayOutcome.IGNORED;
}

// A refused card does not end the page: the payer can try another one there until it expires. A payment still moving
// when the page expires may succeed.
function outcomeOfSession(status: string, payment: string | undefined): GatewayOutcome {
  if (payment === PaymentStatus.SUCCEEDED) return GatewayOutcome.SUCCEEDED;
  const moving: string[] = [PaymentStatus.PENDING, PaymentStatus.PROCESSING];
  if (payment && moving.includes(payment)) return GatewayOutcome.IGNORED;
  const over: string[] = [SessionStatus.EXPIRED, SessionStatus.CANCELLED];
  return over.includes(status) ? GatewayOutcome.FAILED : GatewayOutcome.IGNORED;
}

// The id changes only with the payment's state, so that asking again records nothing new.
function event(
  id: string,
  outcome: GatewayOutcome,
  references: (string | null | undefined)[],
  amount: number,
  currency: string,
  payload: unknown,
): GatewayEvent {
  return {
    id: `mercypay:${id}:${outcome}`,
    type: EVENTS[outcome],
    outcome,
    references: references.filter((reference): reference is string => Boolean(reference)),
    amount: String(amount),
    currency,
    occurredAt: new Date(),
    payload,
  };
}

// An event about no payment we can read: acknowledged, and it touches nothing.
export function ignored(id: string, type: string): GatewayEvent {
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
