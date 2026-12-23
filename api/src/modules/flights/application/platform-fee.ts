import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { fromMinor, toMinor } from '@/modules/shared/money/minor-units';
import type { Money } from '@/modules/shared/money/money';

/**
 * Adds a percentage-based platform fee to a monetary amount.
 *
 * The calculation is performed entirely using integer minor units
 * (e.g. cents for EUR/USD) to avoid floating-point precision issues.
 *
 * The fee is rounded using "half up" rounding:
 * - 1.4 → 1
 * - 1.5 → 2
 * - 1.6 → 2
 *
 * The number of minor-unit digits is determined from the currency:
 * - EUR/USD → 2 digits (cents)
 * - JPY, XAF → 0 digits
 * - KWD → 3 digits
 *
 * @param money - The monetary amount to which the platform fee is applied.
 * @param percent - The fee percentage, expressed as a human-readable percentage.
 *                  Examples: 5 means 5%, 2.5 means 2.5%.
 *
 * @returns A new Money value containing the original amount plus the
 *          calculated platform fee, in the same currency.
 *
 * @example
 * addPlatformFee({ amount: '125.50', currency: 'EUR' }, 5);
 * // => { amount: '131.78', currency: 'EUR' }
 *
 * @example
 * addPlatformFee({ amount: '1000', currency: 'JPY' }, 10);
 * // => { amount: '1100', currency: 'JPY' }
 */
export function addPlatformFee({ amount, currency }: Money, percent: number): Money {
  const digits = currencyDigits(currency);
  const minor = toMinor(amount, digits);
  // 1 basis point = 0.01 %; adding half the divisor before the integer division rounds half up.
  const basisPoints = BigInt(Math.round(percent * 100));
  const fee = (minor * basisPoints + 5000n) / 10000n;

  return { currency, amount: fromMinor(minor + fee, digits) };
}
