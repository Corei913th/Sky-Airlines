import { ENV } from '@/config/env';
import { currencyDigits } from './currency-digits';
import { toMinor } from './minor-units';
import type { Money } from './money';

/**
 * Whether one Mobile Money payment can carry this total.
 *
 * @param total What the customer would pay, in the platform's currency.
 * @returns {boolean} `true` up to the ceiling, the ceiling included.
 */
export function fitsMobileMoney(total: Money): boolean {
  const digits = currencyDigits(total.currency);
  return toMinor(total.amount, digits) <= toMinor(String(ENV.MOBILE_MONEY_MAX_AMOUNT), digits);
}
