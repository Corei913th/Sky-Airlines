import { EUR_TO_XAF_PEG } from '@sky-airlines/contracts';
import { currencyDigits } from './currency-digits';
import { fromMinor, toMinor } from './minor-units';
import type { Money } from './money';

// The CFA franc is pegged to the euro by treaty: 1 EUR = 655.957 XAF, exactly. Other pairs need a live rate, which we do not have.
const RATES: Record<string, Record<string, string>> = { EUR: { XAF: EUR_TO_XAF_PEG } };

/**
 * Converts an amount at a fixed rate, exactly, rounded half up to the smallest unit of the target currency.
 *
 * @param money The amount to convert.
 * @param to The ISO 4217 code of the target currency.
 * @returns {Money} The amount in `to`; the same amount when it already is in `to`.
 * @throws {Error} When no rate is known between the two currencies.
 */
export function convertCurrency(money: Money, to: string): Money {
  if (money.currency === to) return money;

  const rate = RATES[money.currency]?.[to];
  if (!rate) throw new Error(`No exchange rate from ${money.currency} to ${to}`);

  const [whole, fraction = ''] = rate.split('.');
  const fromDigits = currencyDigits(money.currency);
  const numerator =
    toMinor(money.amount, fromDigits) *
    BigInt(whole + fraction) *
    10n ** BigInt(currencyDigits(to));
  const denominator = 10n ** BigInt(fraction.length + fromDigits);

  return {
    currency: to,
    amount: fromMinor((2n * numerator + denominator) / (2n * denominator), currencyDigits(to)),
  };
}
