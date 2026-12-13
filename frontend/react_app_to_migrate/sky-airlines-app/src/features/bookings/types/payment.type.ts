export type PaymentMethod = 'card' | 'mobile_money' | 'cash';

export interface CardDetails {
  holderName: string;
  cardNumber: string;
  expiry: string; // MM/YY
  cvc: string;
}

export interface MobileMoneyDetails {
  provider: 'MTN' | 'Orange';
  phone: string; // E.164 or local format validated
}

export interface PaymentState {
  method: PaymentMethod;
  card?: CardDetails | null;
  mobileMoney?: MobileMoneyDetails | null;
}
