/** Who collects the money: one at a time, chosen by `PAYMENT_PROVIDER`. */
export const PaymentProviderName = {
  NOTCHPAY: 'NOTCHPAY',
  MERCYPAY: 'MERCYPAY',
} as const;
export type PaymentProviderName = (typeof PaymentProviderName)[keyof typeof PaymentProviderName];
