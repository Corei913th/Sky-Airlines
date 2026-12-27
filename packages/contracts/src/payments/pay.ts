/** How a customer pays. */
export const PaymentMethod = {
  MOBILE_MONEY: 'MOBILE_MONEY',
  CARD: 'CARD',
} as const;
export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];

/** The mobile-money networks we charge. */
export const MobileMoneyOperator = {
  MTN: 'MTN',
  ORANGE: 'ORANGE',
} as const;
export type MobileMoneyOperator = (typeof MobileMoneyOperator)[keyof typeof MobileMoneyOperator];

/** One try at paying. Only `SUCCEEDED`, `FAILED` and `CANCELLED` are final. */
export const PaymentAttemptStatus = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  REQUIRES_ACTION: 'REQUIRES_ACTION',
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
} as const;
export type PaymentAttemptStatus = (typeof PaymentAttemptStatus)[keyof typeof PaymentAttemptStatus];

/** What the payer has to do next. */
export const PayAction = {
  REDIRECT: 'REDIRECT',
  CONFIRM_ON_PHONE: 'CONFIRM_ON_PHONE',
} as const;
export type PayAction = (typeof PayAction)[keyof typeof PayAction];

/** Response of `POST /bookings/:id/pay`. */
export interface PayStarted {
  action: PayAction;
  authorizationUrl: string | null;
}

/** Machine-readable `error.data.code` values returned by `/bookings/:id/pay`. */
export const PAYMENT_ERROR = {
  ALREADY_PAID: 'ALREADY_PAID',
  PAYMENT_STARTING: 'PAYMENT_STARTING',
  NOT_PENDING: 'NOT_PENDING',
  OFFER_EXPIRING: 'OFFER_EXPIRING',
  OTHER_METHOD_UNDER_WAY: 'OTHER_METHOD_UNDER_WAY',
  PHONE_REFUSED: 'PHONE_REFUSED',
  PROVIDER_REFUSED: 'PROVIDER_REFUSED',
  AMOUNT_TOO_HIGH: 'AMOUNT_TOO_HIGH',
  PAYMENT_IN_PROGRESS: 'PAYMENT_IN_PROGRESS',
} as const;
