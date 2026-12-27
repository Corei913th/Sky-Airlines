import { Prisma } from '@prisma/client';
import { SalesPeriod } from '../../infrastructure/persistence/prisma/queries/sales-period';

const amount = (value: string) => new Prisma.Decimal(value);
const none = { failed: 0, cancelled: 0, paid: 0, refused: 0, conversion: 0 };

describe('SalesPeriod', () => {
  /**
   * What: payments one millisecond either side of local midnight (UTC+1).
   * Objective: a sale is never counted in two periods, nor in the wrong day.
   */
  it('splits two adjacent periods exactly at local midnight', () => {
    const current = new SalesPeriod('2026-12-24', 7, 'XAF');
    const before = current.previous();
    const midnight = Date.parse('2026-12-23T23:00:00.000Z');

    for (const period of [current, before]) {
      period.collect(new Date(midnight - 1), amount('100'));
      period.collect(new Date(midnight), amount('7'));
      period.collect(null, amount('999'));
    }

    expect(current.figures(none).collected.amount).toBe('7');
    expect(before.figures(none).collected.amount).toBe('100');
    expect(current.daily()[0]).toEqual({
      day: '2026-12-24',
      amount: '7',
      confirmed: 0,
      created: 0,
    });
    expect(before.daily()[6]).toEqual({
      day: '2026-12-23',
      amount: '100',
      confirmed: 0,
      created: 0,
    });
  });

  /**
   * What: confirmations outside the period, then inside.
   * Objective: neither the count nor the fees leak from outside.
   */
  it('ignores confirmations and fees from outside the period', () => {
    const period = new SalesPeriod('2026-12-24', 1, 'XAF');

    period.confirm(new Date('2026-12-20T10:00:00Z'), amount('500'));
    period.confirm(new Date('2027-01-01T10:00:00Z'), amount('500'));
    period.confirm(new Date('2026-12-24T10:00:00Z'), amount('25'));

    expect(period.figures({ ...none, failed: 3 })).toEqual({
      confirmed: 1,
      ...none,
      failed: 3,
      collected: { amount: '0', currency: 'XAF' },
      fees: { amount: '25', currency: 'XAF' },
    });
  });
});
