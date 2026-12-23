import { convertCurrency } from '../convert-currency';

const eur = (amount: string) => ({ amount, currency: 'EUR' });

describe('convertCurrency', () => {
  it.each([
    ['1.00', '656'], // 655.957, rounded to the franc
    ['100.00', '65596'], // 65 595.7
    ['0.01', '7'], // 6.55957
    ['0.00', '0'],
    ['232.75', '152674'], // 152 673.99
  ])('turns %s EUR into %s XAF at the CFA peg', (amount, xaf) => {
    expect(convertCurrency(eur(amount), 'XAF')).toEqual({ amount: xaf, currency: 'XAF' });
  });

  it('rounds to the nearest franc: 5.00 EUR is 3 279.785 XAF, so 3 280', () => {
    expect(convertCurrency(eur('5.00'), 'XAF').amount).toBe('3280');
  });

  it('keeps every digit of a large amount', () => {
    expect(convertCurrency(eur('1000000000.00'), 'XAF').amount).toBe('655957000000');
  });

  it('returns the same amount when it is already in the target currency', () => {
    const xaf = { amount: '1500', currency: 'XAF' };

    expect(convertCurrency(xaf, 'XAF')).toBe(xaf);
  });

  it('refuses a pair it has no rate for, rather than guessing', () => {
    expect(() => convertCurrency({ amount: '10.00', currency: 'USD' }, 'XAF')).toThrow(
      'No exchange rate from USD to XAF',
    );
    expect(() => convertCurrency({ amount: '10', currency: 'XAF' }, 'EUR')).toThrow(
      'No exchange rate from XAF to EUR',
    );
  });
});
