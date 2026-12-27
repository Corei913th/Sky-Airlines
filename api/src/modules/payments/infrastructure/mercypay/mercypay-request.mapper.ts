import { MobileMoneyOperator } from '@sky-airlines/contracts';
import type { MobileMoneyPayer, NewGatewayPayment } from '../../domain/payment-gateway';
import { chargedPhone } from './mercypay-sandbox';

const DESCRIPTION = 'Sky Airlines';
const COUNTRY = 'CMR';
const METHOD = { CARD: 'card', MOBILE_MONEY: 'mobile_money' } as const;
const OPERATORS = {
  [MobileMoneyOperator.MTN]: 'MTN_MOMO_CMR',
  [MobileMoneyOperator.ORANGE]: 'ORANGE_CMR',
};

export function toSessionRequest(payment: NewGatewayPayment) {
  return {
    ...common(payment),
    ui_mode: 'embedded',
    payment_method_types: [METHOD.CARD],
  };
}

export function toChargeRequest(payment: NewGatewayPayment, payer: MobileMoneyPayer) {
  return {
    ...common(payment),
    payment_method: METHOD.MOBILE_MONEY,
    country: COUNTRY,
    provider: OPERATORS[payer.operator],
    phone: chargedPhone(payer).replace('+', ''),
  };
}

function common(payment: NewGatewayPayment) {
  return {
    amount: Number(payment.amount.amount),
    currency: payment.amount.currency,
    description: DESCRIPTION,
    payer_email: payment.email,
    ...(payment.name && { payer_name: payment.name }),
    metadata: { reference: payment.reference },
  };
}
