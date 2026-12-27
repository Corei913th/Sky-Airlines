import { ENV } from '@/config/env';
import { CAMPAY_DEMO_HOST } from '@/config/payment-provider';

// The demo refuses more than 100 XAF and records every amount as 0.00: we send a token amount and keep the price in the description.
const DEMO_MAX = 100;
const DEMO_PRICE = /\[demo:(\d+)\]$/;

const isDemo = (): boolean => new URL(ENV.CAMPAY_BASE_URL).hostname === CAMPAY_DEMO_HOST;

/**
 * What to send CamPay as amount and description.
 *
 * @param amount What the payer owes.
 * @param description The payment's label.
 * @returns {{amount: string, description: string}} The same outside the demo.
 */
export function campayCharge(amount: string, description: string) {
  if (!isDemo()) return { amount, description };
  return {
    amount: String(Math.min(Number(amount), DEMO_MAX)),
    description: `${description} [demo:${amount}]`,
  };
}

/**
 * The amount a CamPay transaction stands for.
 *
 * @param amount The amount CamPay recorded.
 * @param description The transaction's label.
 * @returns {string} The price kept in the label in the demo, else the recorded amount.
 */
export function campayPaid(amount: string, description: string): string {
  return (isDemo() && DEMO_PRICE.exec(description)?.[1]) || amount;
}
