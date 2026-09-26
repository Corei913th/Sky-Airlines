import { fromMinor, toMinor } from '../minor-units';

describe('toMinor', () => {
  it.each([
    ['125.50', 2, 12550n],
    ['1000', 0, 1000n],
    ['10.500', 3, 10500n],
    ['100', 2, 10000n],
    ['0.5', 2, 50n],
    ['12345678901234.99', 2, 1234567890123499n],
  ])('reads %s with %i decimals as %s', (amount, digits, minor) => {
    expect(toMinor(amount, digits)).toBe(minor);
  });

  it('cuts the decimals a currency does not have', () => {
    expect(toMinor('10.999', 2)).toBe(1099n);
  });
});

describe('fromMinor', () => {
  it.each([
    [13178n, 2, '131.78'],
    [1100n, 0, '1100'],
    [10500n, 3, '10.500'],
    [5n, 2, '0.05'],
    [0n, 2, '0.00'],
    [0n, 0, '0'],
  ])('writes %s with %i decimals as %s', (minor, digits, text) => {
    expect(fromMinor(minor, digits)).toBe(text);
  });

  it('is the inverse of toMinor', () => {
    expect(fromMinor(toMinor('987654321.09', 2), 2)).toBe('987654321.09');
  });
});
