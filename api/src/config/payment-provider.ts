/** CamPay's test server: it moves no money. */
export const CAMPAY_DEMO_HOST = 'demo.campay.net';

/** Who collects the money: one at a time, chosen by `PAYMENT_PROVIDER`. */
export const PaymentProviderName = {
  NOTCHPAY: 'NOTCHPAY',
  CAMPAY: 'CAMPAY',
  MERCYPAY: 'MERCYPAY',
} as const;
export type PaymentProviderName = (typeof PaymentProviderName)[keyof typeof PaymentProviderName];
