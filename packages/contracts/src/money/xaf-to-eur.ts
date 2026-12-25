import type { Money } from '../flights/offer';

// Fixed CFA franc / euro treaty peg: 1 EUR = 655.957 XAF, exact.
export const EUR_TO_XAF_PEG = '655.957';

/** The currencies a price can be shown in. */
export const DisplayCurrency = {
  XAF: 'XAF',
  EUR: 'EUR',
} as const;
export type DisplayCurrency = (typeof DisplayCurrency)[keyof typeof DisplayCurrency];
export const DISPLAY_CURRENCIES = [DisplayCurrency.XAF, DisplayCurrency.EUR] as const;

const EUR_DECIMALS = 2;
const DECIMAL_BASE = 10n;
const HALF_ROUND_FACTOR = 2n;
const [PEG_WHOLE, PEG_FRACTION = ''] = EUR_TO_XAF_PEG.split('.');
const PEG_NUMERATOR_SCALE = DECIMAL_BASE ** BigInt(PEG_FRACTION.length + EUR_DECIMALS);
const PEG_DENOMINATOR = BigInt(PEG_WHOLE + PEG_FRACTION);

function formatEurCents(cents: bigint): string {
  const text = cents.toString().padStart(EUR_DECIMALS + 1, '0');
  return `${text.slice(0, -EUR_DECIMALS)}.${text.slice(-EUR_DECIMALS)}`;
}

/**
 * Converts a XAF amount to EUR at the fixed CFA peg, rounded half up to cents on integer minor units.
 *
 * @param money The amount to convert (`XAF`, or already `EUR`).
 * @returns {Money} The equivalent amount in `EUR`; the same object when already `EUR`.
 * @throws {Error} When `money.currency` is neither `XAF` nor `EUR`.
 */
export function convertXafToEur(money: Money): Money {
  if (money.currency === DisplayCurrency.EUR) return money;
  if (money.currency !== DisplayCurrency.XAF) {
    throw new Error(`No exchange rate from ${money.currency} to EUR`);
  }

  const [whole] = money.amount.split('.');
  const numerator = BigInt(whole) * PEG_NUMERATOR_SCALE;
  const cents =
    (HALF_ROUND_FACTOR * numerator + PEG_DENOMINATOR) / (HALF_ROUND_FACTOR * PEG_DENOMINATOR);

  return { currency: 'EUR', amount: formatEurCents(cents) };
}
