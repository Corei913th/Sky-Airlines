import type { Money } from '@sky-airlines/contracts';

/** Adds amounts of the same currency as whole minor units, never as floats. */
export function addMoney(base: Money, others: Money[]): Money {
  const digits =
    new Intl.NumberFormat('en', { style: 'currency', currency: base.currency }).resolvedOptions()
      .maximumFractionDigits ?? 2;
  const unit = 10 ** digits;
  const sum = [base, ...others].reduce(
    (minor, m) => minor + Math.round(Number(m.amount) * unit),
    0,
  );
  return { amount: (sum / unit).toFixed(digits), currency: base.currency };
}
