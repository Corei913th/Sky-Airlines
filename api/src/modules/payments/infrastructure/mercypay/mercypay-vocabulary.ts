// The words of Mercy Pay's API.
export const PaymentStatus = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
  CANCELED: 'canceled',
  EXPIRED: 'expired',
  REFUNDED: 'refunded',
  DISPUTED: 'disputed',
} as const;
export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const SessionStatus = {
  CREATED: 'created',
  PENDING_PAYMENT: 'pending_payment',
  COMPLETED: 'completed',
  EXPIRED: 'expired',
  CANCELLED: 'cancelled',
} as const;
export type SessionStatus = (typeof SessionStatus)[keyof typeof SessionStatus];

export const SESSION_PREFIX = 'cs_';
export const PAYMENT_EVENT_PREFIXES = ['payment.', 'checkout_session.'];
export const SANDBOX_KEY_PREFIX = 'mp_sandbox_';
