import { convertXafToEur, EUR_TO_XAF_PEG } from '@sky-airlines/contracts';

const xaf = (amount: string) => ({ amount, currency: 'XAF' });

describe('convertXafToEur', () => {
  it('shares the exact CFA franc to euro treaty peg', () => {
    expect(EUR_TO_XAF_PEG).toBe('655.957');
  });

  it.each([
    ['655957', '1000.00'],
    ['6559570', '10000.00'],
    ['0', '0.00'],
    ['655957.00', '1000.00'],
  ])('converts exact peg multiple %s XAF to %s EUR', (amount, eur) => {
    expect(convertXafToEur(xaf(amount))).toEqual({ amount: eur, currency: 'EUR' });
  });

  it.each([
    ['656', '1.00'],
    ['1000', '1.52'],
    ['100000', '152.45'],
    ['3', '0.00'],
    ['4', '0.01'],
    ['152674', '232.75'],
  ])('rounds %s XAF half up to %s EUR', (amount, eur) => {
    expect(convertXafToEur(xaf(amount))).toEqual({ amount: eur, currency: 'EUR' });
  });

  it.each([
    ['655957000000', '1000000000.00'],
    ['655957000000000000', '1000000000000000.00'],
  ])('keeps every digit of large amount %s XAF', (amount, eur) => {
    expect(convertXafToEur(xaf(amount))).toEqual({ amount: eur, currency: 'EUR' });
  });

  it('returns the same amount when it is already in EUR', () => {
    const eur = { amount: '12.50', currency: 'EUR' };

    expect(convertXafToEur(eur)).toBe(eur);
  });

  it('refuses a currency it has no rate for', () => {
    expect(() => convertXafToEur({ amount: '10.00', currency: 'USD' })).toThrow(
      'No exchange rate from USD to EUR',
    );
  });
});
