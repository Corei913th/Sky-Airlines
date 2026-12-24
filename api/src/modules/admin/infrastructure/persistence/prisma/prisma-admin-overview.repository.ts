import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { AdminOverview } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { AdminOverviewRepository } from '../../../domain/admin-overview.repository';

const DAY_MS = 24 * 60 * 60_000;
// Days are counted in Cameroon's time (UTC+1, no summer time).
const LOCAL_OFFSET_MS = 60 * 60_000;

const localDay = (date: Date): string =>
  new Date(date.getTime() + LOCAL_OFFSET_MS).toISOString().slice(0, 10);

@Injectable()
export class PrismaAdminOverviewRepository implements AdminOverviewRepository {
  constructor(private readonly prisma: PrismaService) {}

  async since(days: number): Promise<Omit<AdminOverview, 'toHandle'>> {
    const now = Date.now();
    const first = localDay(new Date(now - (days - 1) * DAY_MS));
    const from = new Date(Date.parse(first) - LOCAL_OFFSET_MS);
    const currency = ENV.PLATFORM_CURRENCY;
    const confirmedSince = { currency, confirmedAt: { gte: from } };

    const [payments, confirmed, failed] = await Promise.all([
      this.prisma.payment.findMany({
        where: { status: 'SUCCEEDED', currency, completedAt: { gte: from } },
        select: { amountPaid: true, completedAt: true },
      }),
      this.prisma.booking.aggregate({
        where: confirmedSince,
        _count: true,
        _sum: { platformFeeAmount: true },
      }),
      this.prisma.booking.count({ where: { status: 'FAILED', updatedAt: { gte: from } } }),
    ]);

    const byDay = new Map<string, Prisma.Decimal>();
    for (let i = 0; i < days; i += 1) {
      byDay.set(localDay(new Date(from.getTime() + i * DAY_MS)), new Prisma.Decimal(0));
    }
    let collected = new Prisma.Decimal(0);
    for (const { amountPaid, completedAt } of payments) {
      const day = localDay(completedAt ?? from);
      byDay.set(day, amountPaid.plus(byDay.get(day) ?? 0));
      collected = collected.plus(amountPaid);
    }

    const money = (amount: Prisma.Decimal) => amount.toFixed(currencyDigits(currency));
    return {
      confirmed: confirmed._count,
      failed,
      collected: { amount: money(collected), currency },
      fees: { amount: money(confirmed._sum.platformFeeAmount ?? new Prisma.Decimal(0)), currency },
      daily: [...byDay].map(([day, amount]) => ({ day, amount: money(amount) })),
    };
  }
}
