/** Response of `POST /bookings/:id/pay`. */
export interface PayStarted {
  action: 'REDIRECT' | 'CONFIRM_ON_PHONE';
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
} as const;
