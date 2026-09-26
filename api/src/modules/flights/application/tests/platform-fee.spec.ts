import { addPlatformFee } from '../platform-fee';

describe('addPlatformFee', () => {
  const total = (amount: string, currency: string, percent: number) =>
    addPlatformFee({ amount, currency }, percent).amount;

  it('adds the percentage to the price', () => {
    expect(total('100.00', 'EUR', 5)).toBe('105.00');
    expect(total('249.99', 'USD', 10)).toBe('274.99');
  });

  it('rounds half up on the smallest unit', () => {
    // 10.10 * 5% = 0.505 -> 0.51
    expect(total('10.10', 'EUR', 5)).toBe('10.61');
  });

  it('leaves the price untouched at 0 %', () => {
    expect(total('87.30', 'EUR', 0)).toBe('87.30');
  });

  it('needs no decimals for the FCFA (XAF)', () => {
    expect(total('152000', 'XAF', 5)).toBe('159600');
    // 5 % of 30 is 1.5: rounded half up to 2, on a whole franc.
    expect(total('30', 'XAF', 5)).toBe('32');
  });

  it('follows the currency: no decimals for JPY, three for KWD', () => {
    expect(total('1000', 'JPY', 5)).toBe('1050');
    expect(total('10.500', 'KWD', 10)).toBe('11.550');
  });

  it('keeps every digit of a large amount, which a float would lose', () => {
    expect(total('12345678901234.99', 'EUR', 0)).toBe('12345678901234.99');
  });

  it('accepts an amount with fewer decimals than the currency', () => {
    expect(total('100', 'EUR', 5)).toBe('105.00');
    expect(total('0.5', 'EUR', 0)).toBe('0.50');
  });

  it('accepts a fractional percentage', () => {
    expect(total('200.00', 'EUR', 2.5)).toBe('205.00');
  });

  it('keeps the currency', () => {
    expect(addPlatformFee({ amount: '10.00', currency: 'GBP' }, 5).currency).toBe('GBP');
  });
});
