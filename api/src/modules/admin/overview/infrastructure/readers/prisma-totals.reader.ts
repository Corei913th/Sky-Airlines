import { Injectable } from '@nestjs/common';
import { Prisma, UserRole } from '@prisma/client';
import { type AdminTotals, BookingStatus } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { TotalsReader } from '../../application/queries/totals.reader';
import { LIVE, SUCCEEDED } from './attempt-states.sql';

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
export class PrismaTotalsReader implements TotalsReader {
  constructor(private readonly prisma: PrismaService) {}

  async read(): Promise<AdminTotals> {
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
