import { ENV } from '@/config/env';
import { customerPrice } from '../customer-price';

describe('customerPrice', () => {
  beforeEach(() => {
    ENV.PLATFORM_CURRENCY = 'XAF';
    ENV.PLATFORM_FEE_PERCENT = 10;
  });

  it('converts into the platform currency, then adds the fee', () => {
    // 100.00 EUR = 65 596 XAF; 10 % of it = 6 559.6, rounded to 6 560.
    expect(customerPrice({ amount: '100.00', currency: 'EUR' })).toEqual({
      total: { amount: '72156', currency: 'XAF' },
      fee: { amount: '6560', currency: 'XAF' },
    });
  });

  it('gives a fee that adds up exactly with the converted price', () => {
    const { total, fee } = customerPrice({ amount: '232.75', currency: 'EUR' });

    // 232.75 EUR = 152 674 XAF.
    expect(Number(total.amount) - Number(fee.amount)).toBe(152674);
  });

  it('adds only the fee when the supplier already charges in the platform currency', () => {
    expect(customerPrice({ amount: '10000', currency: 'XAF' })).toEqual({
      total: { amount: '11000', currency: 'XAF' },
      fee: { amount: '1000', currency: 'XAF' },
    });
  });

  it('has a zero fee at 0 %', () => {
    ENV.PLATFORM_FEE_PERCENT = 0;

    expect(customerPrice({ amount: '10000', currency: 'XAF' }).fee.amount).toBe('0');
  });

  it('refuses a supplier currency it cannot convert', () => {
    expect(() => customerPrice({ amount: '10.00', currency: 'USD' })).toThrow('No exchange rate');
  });
});
