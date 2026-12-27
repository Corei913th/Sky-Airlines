import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma, UserRole } from '@prisma/client';
import {
  ActivityKind,
  type AdminActivity,
  type AdminOverview,
  type AdminTotals,
  BookingStatus,
  PaymentAttemptStatus,
} from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { LIVE_ATTEMPT_STATUSES } from '../../../../payments/infrastructure/persistence/prisma/live-attempt';
import { AdminOverviewRepository } from '../../../domain/repositories/admin-overview.repository';
import { CUSTOMER_COLUMNS, type CustomerRow, customerOf } from './mappers/admin-customer.mapper';
import { type PeriodCounts, SalesPeriod, localDay } from './queries/sales-period';

const DAY_MS = 24 * 60 * 60_000;
const TOP_ROUTES = 5;
const LATEST = 10;

// A payment attempt that took the money, and one still under way; any other was refused.
const SUCCEEDED = Prisma.sql`status::text = ${PaymentAttemptStatus.SUCCEEDED}`;
const LIVE = Prisma.sql`status::text IN (${Prisma.join(LIVE_ATTEMPT_STATUSES)})`;

/** The period's counts. Conversion follows the bookings created in it, whenever they were paid. */
const periodCountsSql = ({ from, until }: SalesPeriod) => {
  const created = Prisma.sql`"createdAt" >= ${from} AND "createdAt" < ${until}`;

  return Prisma.sql`
    SELECT (SELECT count(*)::int FROM "Booking" WHERE status::text = ${BookingStatus.FAILED}
              AND "updatedAt" >= ${from} AND "updatedAt" < ${until}) AS failed,
           (SELECT count(*)::int FROM "Booking"
              WHERE "cancelledAt" >= ${from} AND "cancelledAt" < ${until}) AS cancelled,
           (SELECT count(*)::int FROM "PaymentAttempt" WHERE ${created} AND ${SUCCEEDED}) AS paid,
           (SELECT count(*)::int FROM "PaymentAttempt"
              WHERE ${created} AND NOT (${SUCCEEDED}) AND NOT (${LIVE})) AS refused,
           (SELECT COALESCE(round(100.0 * count(*) FILTER (
                     WHERE status::text = ${BookingStatus.CONFIRMED}) / NULLIF(count(*), 0), 1), 0)::float
              FROM "Booking" WHERE ${created}) AS conversion`;
};

interface ActivityRecord extends CustomerRow {
  bookingId: string;
  kind: ActivityKind;
  reference: string | null;
  at: Date;
}

/** Each thing that happened to a booking, from the dates the tables keep; newest first. */
const activitySql = (limit: number) => Prisma.sql`
  SELECT e."bookingId", e.kind, e.at, b."bookingReference" AS reference, ${CUSTOMER_COLUMNS}
  FROM (
    SELECT id AS "bookingId", ${ActivityKind.CREATED}::text AS kind, "createdAt" AS at FROM "Booking"
    UNION ALL
    SELECT id, ${ActivityKind.CONFIRMED}, "confirmedAt" FROM "Booking" WHERE "confirmedAt" IS NOT NULL
    UNION ALL
    SELECT id, ${ActivityKind.CANCELLED}, "cancelledAt" FROM "Booking" WHERE "cancelledAt" IS NOT NULL
    UNION ALL
    SELECT id, ${ActivityKind.FAILED}, "updatedAt" FROM "Booking"
    WHERE status::text = ${BookingStatus.FAILED}
    UNION ALL
    SELECT "bookingId", ${ActivityKind.PAID}, "completedAt" FROM "Payment"
    WHERE status::text = ${PaymentStatus.SUCCEEDED} AND "completedAt" IS NOT NULL
  ) e
  JOIN "Booking" b ON b.id = e."bookingId"
  JOIN "User" u ON u.id = b."userId"
  ORDER BY e.at DESC, e."bookingId"
  LIMIT ${limit}`;

const toActivity = (row: ActivityRecord): AdminActivity => ({
  bookingId: row.bookingId,
  kind: row.kind,
  reference: row.reference,
  customer: customerOf(row),
  at: row.at.toISOString(),
});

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

  return Prisma.sql`
    SELECT (SELECT count(*)::int FROM "Booking") AS "all",
           ${bookings([BookingStatus.CONFIRMED])} AS confirmed,
           ${bookings([BookingStatus.PENDING, BookingStatus.CONFIRMING])} AS waiting,
           ${bookings([BookingStatus.FAILED])} AS failed,
           (SELECT COALESCE(sum("amountPaid" - "amountRefunded"), 0) FROM "Payment"
            WHERE ${SUCCEEDED} AND currency = ${currency}) AS collected,
           ${attempts(SUCCEEDED)} AS succeeded,
           ${attempts(LIVE)} AS "underWay",
           ${attempts(Prisma.sql`NOT (${SUCCEEDED}) AND NOT (${LIVE})`)} AS refused,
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

    const [payments, bookings, created, routes, statuses, activity, [counts], [countsBefore]] =
      await Promise.all([
        this.prisma.payment.findMany({
          where: { status: PaymentStatus.SUCCEEDED, currency, completedAt: { gte: before.from } },
          select: { amountPaid: true, amountRefunded: true, completedAt: true },
        }),
        this.prisma.booking.findMany({
          where: { currency, confirmedAt: { gte: before.from }, cancelledAt: null },
          select: { confirmedAt: true, platformFeeAmount: true },
        }),
        this.prisma.booking.findMany({
          where: { createdAt: { gte: current.from } },
          select: { createdAt: true },
        }),
        this.prisma.$queryRaw<AdminOverview['routes']>(
          topRoutesSql(current.from, currency, TOP_ROUTES),
        ),
        this.prisma.booking.groupBy({
          by: ['status'],
          where: { createdAt: { gte: current.from } },
          _count: true,
        }),
        this.prisma.$queryRaw<ActivityRecord[]>(activitySql(LATEST)),
        this.prisma.$queryRaw<[PeriodCounts]>(periodCountsSql(current)),
        this.prisma.$queryRaw<[PeriodCounts]>(periodCountsSql(before)),
      ]);

    for (const { amountPaid, amountRefunded, completedAt } of payments) {
      const kept = amountPaid.minus(amountRefunded);
      for (const period of [current, before]) period.collect(completedAt, kept);
    }
    for (const { confirmedAt, platformFeeAmount } of bookings) {
      for (const period of [current, before]) period.confirm(confirmedAt, platformFeeAmount);
    }
    for (const { createdAt } of created) current.create(createdAt);

    return {
      ...current.figures(counts),
      daily: current.daily(),
      previous: before.figures(countsBefore),
      statuses: statuses.map(({ status, _count }) => ({ status, count: _count })),
      routes,
      activity: activity.map(toActivity),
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
