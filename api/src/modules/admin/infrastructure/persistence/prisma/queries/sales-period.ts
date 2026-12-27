import { Prisma } from '@prisma/client';
import type { AdminFigures } from '@sky-airlines/contracts';
import { currencyDigits } from '@/modules/shared/money/currency-digits';

/** The counts of a period that are not summed day by day. */
export type PeriodCounts = Pick<
  AdminFigures,
  'failed' | 'cancelled' | 'paid' | 'refused' | 'conversion'
>;

const DAY_MS = 24 * 60 * 60_000;
// Days are counted in Cameroon's time (UTC+1, no summer time).
const LOCAL_OFFSET_MS = 60 * 60_000;

export const localDay = (date: Date): string =>
  new Date(date.getTime() + LOCAL_OFFSET_MS).toISOString().slice(0, 10);

/** The instants that bound the local days `first` to `last`, both included; `until` is excluded. */
export const localBounds = (first: string, last: string) => ({
  from: new Date(Date.parse(first) - LOCAL_OFFSET_MS),
  until: new Date(Date.parse(last) + DAY_MS - LOCAL_OFFSET_MS),
});

/** The sales of `days` local days starting at `first`; anything dated outside them is ignored. */
export class SalesPeriod {
  readonly from: Date;
  private readonly byDay = new Map<
    string,
    { amount: Prisma.Decimal; confirmed: number; created: number }
  >();
  private fees = new Prisma.Decimal(0);

  constructor(
    first: string,
    private readonly days: number,
    readonly currency: string,
  ) {
    this.from = new Date(Date.parse(first) - LOCAL_OFFSET_MS);
    for (let i = 0; i < days; i += 1) {
      const day = localDay(new Date(this.from.getTime() + i * DAY_MS));
      this.byDay.set(day, { amount: new Prisma.Decimal(0), confirmed: 0, created: 0 });
    }
  }

  get until(): Date {
    return new Date(this.from.getTime() + this.days * DAY_MS);
  }

  previous(): SalesPeriod {
    const first = localDay(new Date(this.from.getTime() - this.days * DAY_MS));
    return new SalesPeriod(first, this.days, this.currency);
  }

  includes(date: Date | null): boolean {
    return date !== null && this.byDay.has(localDay(date));
  }

  collect(date: Date | null, amount: Prisma.Decimal): void {
    const day = date && this.byDay.get(localDay(date));
    if (day) day.amount = day.amount.plus(amount);
  }

  confirm(date: Date | null, fee: Prisma.Decimal): void {
    const day = date && this.byDay.get(localDay(date));
    if (!day) return;
    day.confirmed += 1;
    this.fees = this.fees.plus(fee);
  }

  create(date: Date): void {
    const day = this.byDay.get(localDay(date));
    if (day) day.created += 1;
  }

  figures(counts: PeriodCounts) {
    const days = [...this.byDay.values()];
    const collected = days.reduce((sum, { amount }) => sum.plus(amount), new Prisma.Decimal(0));
    return {
      confirmed: days.reduce((sum, { confirmed }) => sum + confirmed, 0),
      ...counts,
      collected: this.money(collected),
      fees: this.money(this.fees),
    };
  }

  daily() {
    return [...this.byDay].map(([day, { amount, confirmed, created }]) => ({
      day,
      amount: this.money(amount).amount,
      confirmed,
      created,
    }));
  }

  private money(amount: Prisma.Decimal) {
    return { amount: amount.toFixed(currencyDigits(this.currency)), currency: this.currency };
  }
}
