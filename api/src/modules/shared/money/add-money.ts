import { currencyDigits } from './currency-digits';
import { fromMinor, toMinor } from './minor-units';
import type { Money } from './money';

/**
 * Sums amounts of one currency in whole minor units.
 *
 * @param currency The currency of the result, and of every amount.
 * @param amounts What to add; none gives zero.
 * @returns {Money} The exact sum.
 * @throws {Error} When an amount is in another currency.
 */
export function addMoney(currency: string, amounts: Money[]): Money {
  const digits = currencyDigits(currency);
  const sum = amounts.reduce((total, money) => {
    if (money.currency !== currency) throw new Error(`Cannot add ${money.currency} to ${currency}`);
    return total + toMinor(money.amount, digits);
  }, 0n);
  return { currency, amount: fromMinor(sum, digits) };
}
