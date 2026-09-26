/**
 * Reads a decimal amount as a whole number of minor units (cents), so it can be computed on without a float.
 *
 * @param amount A decimal string such as `"125.50"`; decimals beyond `digits` are cut.
 * @param digits The number of decimals of the currency.
 * @returns {bigint} `12550n` for `"125.50"` with 2 digits.
 */
export function toMinor(amount: string, digits: number): bigint {
  const [whole, fraction = ''] = amount.split('.');
  return BigInt(whole + fraction.padEnd(digits, '0').slice(0, digits));
}

/**
 * Writes minor units back as a decimal string with exactly `digits` decimals.
 *
 * @param minor A whole number of minor units.
 * @param digits The number of decimals of the currency.
 * @returns {string} `"131.78"` for `13178n` with 2 digits, `"1100"` for `1100n` with 0.
 */
export function fromMinor(minor: bigint, digits: number): string {
  const text = minor.toString().padStart(digits + 1, '0');
  return digits === 0 ? text : `${text.slice(0, -digits)}.${text.slice(-digits)}`;
}
