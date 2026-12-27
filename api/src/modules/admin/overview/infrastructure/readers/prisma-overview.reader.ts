import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma } from '@prisma/client';
import type { AdminOverview } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import {
  type PeriodCounts,
  SalesPeriod,
  localDay,
} from '../../../infrastructure/persistence/prisma/queries/sales-period';
import { OverviewReader } from '../../application/queries/overview.reader';
import { type ActivityRecord, toActivity } from '../mappers/activity.mapper';
import { activitySql } from './activity.sql';
import { periodCountsSql } from './period-counts.sql';

const DAY_MS = 24 * 60 * 60_000;
const TOP_ROUTES = 5;
const LATEST = 5;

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

@Injectable()
export class PrismaOverviewReader implements OverviewReader {
  constructor(private readonly prisma: PrismaService) {}

  async read(days: number): Promise<Omit<AdminOverview, 'toHandle'>> {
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
}
