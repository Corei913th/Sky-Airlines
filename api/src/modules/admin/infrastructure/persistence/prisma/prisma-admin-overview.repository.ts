import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma, UserRole } from '@prisma/client';
import { type AdminOverview, type AdminTotals, BookingStatus } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { LIVE_ATTEMPT_STATUSES } from '../../../../payments/infrastructure/persistence/prisma/live-attempt';
import { AdminOverviewRepository } from '../../../domain/repositories/admin-overview.repository';
import { SalesPeriod, localDay } from './queries/sales-period';

const DAY_MS = 24 * 60 * 60_000;
const TOP_ROUTES = 5;

/** The routes of the bookings confirmed since `from`, most booked first. */
const topRoutesSql = (from: Date, currency: string, limit: number) => Prisma.sql`
  SELECT s."originCode" || ' → ' || s."destinationCode" AS route,
         min(s."originName" || ' → ' || s."destinationName") AS airports, count(*)::int AS count
  FROM "BookingSlice" s
  JOIN "Booking" b ON b.id = s."bookingId"
  WHERE b.currency = ${currency} AND b."confirmedAt" >= ${from}
  GROUP BY route
  ORDER BY count DESC, route
  LIMIT ${limit}`;

interface Totals {
  all: number;
  confirmed: number;
  waiting: number;
  failed: number;
  collected: Prisma.Decimal;
  succeeded: number;
  underWay: number;
  refused: number;
  customers: number;
  buyers: number;
  team: number;
}

/** Every counter of the lists in one round trip. */
const totalsSql = (currency: string) => {
  const bookings = (status: BookingStatus[]) => Prisma.sql`
    (SELECT count(*)::int FROM "Booking" WHERE status::text IN (${Prisma.join(status)}))`;
  const attempts = (condition: Prisma.Sql) => Prisma.sql`
    (SELECT count(*)::int FROM "PaymentAttempt" WHERE ${condition})`;
  const live = Prisma.sql`status::text IN (${Prisma.join(LIVE_ATTEMPT_STATUSES)})`;
  const succeeded = Prisma.sql`status::text = ${PaymentStatus.SUCCEEDED}`;

  return Prisma.sql`
    SELECT (SELECT count(*)::int FROM "Booking") AS "all",
           ${bookings([BookingStatus.CONFIRMED])} AS confirmed,
           ${bookings([BookingStatus.PENDING, BookingStatus.CONFIRMING])} AS waiting,
           ${bookings([BookingStatus.FAILED])} AS failed,
           (SELECT COALESCE(sum("amountPaid"), 0) FROM "Payment"
            WHERE ${succeeded} AND currency = ${currency}) AS collected,
           ${attempts(succeeded)} AS succeeded,
           ${attempts(live)} AS "underWay",
           ${attempts(Prisma.sql`NOT (${succeeded}) AND NOT (${live})`)} AS refused,
           (SELECT count(*)::int FROM "User" WHERE role::text = ${UserRole.CLIENT}) AS customers,
           (SELECT count(DISTINCT "userId")::int FROM "Booking") AS buyers,
           (SELECT count(*)::int FROM "User" WHERE role::text <> ${UserRole.CLIENT}) AS team`;
};

@Injectable()
export class PrismaAdminOverviewRepository implements AdminOverviewRepository {
  constructor(private readonly prisma: PrismaService) {}

  async since(days: number): Promise<Omit<AdminOverview, 'toHandle'>> {
    const first = localDay(new Date(Date.now() - (days - 1) * DAY_MS));
    const current = new SalesPeriod(first, days, ENV.PLATFORM_CURRENCY);
    const before = current.previous();
    const { currency } = current;

    const [payments, bookings, routes, failed, failedBefore, statuses] = await Promise.all([
      this.prisma.payment.findMany({
        where: { status: PaymentStatus.SUCCEEDED, currency, completedAt: { gte: before.from } },
        select: { amountPaid: true, completedAt: true },
      }),
      this.prisma.booking.findMany({
        where: { currency, confirmedAt: { gte: before.from } },
        select: { confirmedAt: true, platformFeeAmount: true },
      }),
      this.prisma.$queryRaw<AdminOverview['routes']>(
        topRoutesSql(current.from, currency, TOP_ROUTES),
      ),
      this.prisma.booking.count({
        where: { status: BookingStatus.FAILED, updatedAt: { gte: current.from } },
      }),
      this.prisma.booking.count({
        where: { status: BookingStatus.FAILED, updatedAt: { gte: before.from, lt: current.from } },
      }),
      this.prisma.booking.groupBy({
        by: ['status'],
        where: { createdAt: { gte: current.from } },
        _count: true,
      }),
    ]);

    for (const { amountPaid, completedAt } of payments) {
      for (const period of [current, before]) period.collect(completedAt, amountPaid);
    }
    for (const { confirmedAt, platformFeeAmount } of bookings) {
      for (const period of [current, before]) period.confirm(confirmedAt, platformFeeAmount);
    }

    return {
      ...current.figures(failed),
      daily: current.daily(),
      previous: before.figures(failedBefore),
      statuses: statuses.map(({ status, _count }) => ({ status, count: _count })),
      routes,
    };
  }

  async totals(): Promise<AdminTotals> {
    const currency = ENV.PLATFORM_CURRENCY;
    const [row] = await this.prisma.$queryRaw<[Totals]>(totalsSql(currency));
    const { all, confirmed, waiting, failed, succeeded, underWay, customers, buyers, team } = row;
    return {
      bookings: { all, confirmed, waiting, failed },
      payments: {
        collected: { amount: row.collected.toFixed(currencyDigits(currency)), currency },
        succeeded,
        underWay,
        failed: row.refused,
      },
      accounts: { customers, buyers, team },
    };
  }
}
