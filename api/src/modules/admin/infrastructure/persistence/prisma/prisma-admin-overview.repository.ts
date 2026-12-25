import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma } from '@prisma/client';
import { type AdminOverview, BookingStatus } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AdminOverviewRepository } from '../../../domain/repositories/admin-overview.repository';
import { SalesPeriod, localDay } from './queries/sales-period';

const DAY_MS = 24 * 60 * 60_000;
const TOP_ROUTES = 5;

/** The routes of the bookings confirmed since `from`, most booked first. */
const topRoutesSql = (from: Date, currency: string, limit: number) => Prisma.sql`
  SELECT s."originCode" || ' → ' || s."destinationCode" AS route, count(*)::int AS count
  FROM "BookingSlice" s
  JOIN "Booking" b ON b.id = s."bookingId"
  WHERE b.currency = ${currency} AND b."confirmedAt" >= ${from}
  GROUP BY route
  ORDER BY count DESC, route
  LIMIT ${limit}`;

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
}
