import { Injectable } from '@nestjs/common';
import type { AdminOverview } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AdminOverviewRepository } from '../../../domain/repositories/admin-overview.repository';
import { SalesPeriod, localDay } from './queries/sales-period';

const DAY_MS = 24 * 60 * 60_000;
const TOP_ROUTES = 5;

@Injectable()
export class PrismaAdminOverviewRepository implements AdminOverviewRepository {
  constructor(private readonly prisma: PrismaService) {}

  async since(days: number): Promise<Omit<AdminOverview, 'toHandle'>> {
    const first = localDay(new Date(Date.now() - (days - 1) * DAY_MS));
    const current = new SalesPeriod(first, days, ENV.PLATFORM_CURRENCY);
    const before = current.previous();
    const { currency } = current;

    const [payments, bookings, failed, failedBefore, statuses] = await Promise.all([
      this.prisma.payment.findMany({
        where: { status: 'SUCCEEDED', currency, completedAt: { gte: before.from } },
        select: { amountPaid: true, completedAt: true },
      }),
      this.prisma.booking.findMany({
        where: { currency, confirmedAt: { gte: before.from } },
        select: {
          confirmedAt: true,
          platformFeeAmount: true,
          slices: { select: { originCode: true, destinationCode: true } },
        },
      }),
      this.prisma.booking.count({
        where: { status: 'FAILED', updatedAt: { gte: current.from } },
      }),
      this.prisma.booking.count({
        where: { status: 'FAILED', updatedAt: { gte: before.from, lt: current.from } },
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
    const routes = new Map<string, number>();
    for (const { confirmedAt, platformFeeAmount, slices } of bookings) {
      for (const period of [current, before]) period.confirm(confirmedAt, platformFeeAmount);
      if (!current.includes(confirmedAt)) continue;
      for (const { originCode, destinationCode } of slices) {
        const route = `${originCode} → ${destinationCode}`;
        routes.set(route, (routes.get(route) ?? 0) + 1);
      }
    }

    return {
      ...current.figures(failed),
      daily: current.daily(),
      previous: before.figures(failedBefore),
      statuses: statuses.map(({ status, _count }) => ({ status, count: _count })),
      routes: [...routes]
        .map(([route, count]) => ({ route, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, TOP_ROUTES),
    };
  }
}
