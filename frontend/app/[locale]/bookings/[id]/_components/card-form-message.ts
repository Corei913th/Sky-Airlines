// What the embedded card form posts to our page.
export const CardFormMessage = {
  RESIZE: 'resize',
  SUCCEEDED: 'payment_succeeded',
  EXPIRED: 'expired',
  ERROR: 'error',
} as const;
export type CardFormMessage = (typeof CardFormMessage)[keyof typeof CardFormMessage];

export const CARD_FORM_SOURCE = 'mercy-pay';
