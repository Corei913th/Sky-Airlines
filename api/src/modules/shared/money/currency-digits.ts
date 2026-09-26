/**
 * Tells how many decimals a currency has, from its ISO 4217 definition: 2 for EUR, 3 for KWD, 0 for XAF (the FCFA) and JPY.
 *
 * @param currency The ISO 4217 code, e.g. `XAF`.
 * @returns {number} The number of decimals.
 */
export function currencyDigits(currency: string): number {
  return (
    new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
      .maximumFractionDigits ?? 2
  );
}
