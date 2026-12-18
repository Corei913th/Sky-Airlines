import { UnprocessableEntityException } from '@nestjs/common';
import { ENV } from '@/config/env';
import { assertWithinLimit } from '../assert-within-limit';

describe('assertWithinLimit', () => {
  const total = (amount: string) => ({ amount, currency: 'XAF' });
  const limit = ENV.MOBILE_MONEY_MAX_AMOUNT;

  it('accepts a Mobile Money total at the ceiling', () => {
    expect(() => assertWithinLimit(total(String(limit)), 'MOBILE_MONEY')).not.toThrow();
  });

  it('refuses a Mobile Money total above the ceiling with the ceiling as data', () => {
    const attempt = () => assertWithinLimit(total(String(limit + 1)), 'MOBILE_MONEY');

    expect(attempt).toThrow(UnprocessableEntityException);
    try {
      attempt();
    } catch (error) {
      expect((error as UnprocessableEntityException).getResponse()).toMatchObject({
        data: { code: 'AMOUNT_TOO_HIGH', max: { amount: String(limit), currency: 'XAF' } },
      });
    }
  });

  it('never refuses a card payment on its amount', () => {
    expect(() => assertWithinLimit(total(String(limit * 10)), 'CARD')).not.toThrow();
  });
});
