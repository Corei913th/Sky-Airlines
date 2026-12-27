import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma } from '@prisma/client';
import { type AdminUserDetail, BookingStatus } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { AccountDetailReader } from '../../application/queries/account-detail.reader';
import { type AccountDetailRow, toAccount } from '../mappers/account.mapper';
import { ACCOUNT_COLUMNS } from './account-columns.sql';

// One account with its latest phone, its confirmed trips and the money it really paid.
const userDetailSql = (id: string, currency: string) => Prisma.sql`
  SELECT ${ACCOUNT_COLUMNS},
         (SELECT t.phone FROM "BookingPassenger" t JOIN "Booking" b ON b.id = t."bookingId"
          WHERE b."userId" = u.id AND t.phone IS NOT NULL
          ORDER BY b."createdAt" DESC LIMIT 1) AS phone,
         (SELECT count(*)::int FROM "Booking" b
          WHERE b."userId" = u.id AND b.status::text = ${BookingStatus.CONFIRMED}) AS trips,
         (SELECT COALESCE(sum(p."amountPaid" - p."amountRefunded"), 0) FROM "Payment" p
          JOIN "Booking" b ON b.id = p."bookingId"
          WHERE b."userId" = u.id AND p.status::text = ${PaymentStatus.SUCCEEDED}
            AND p.currency = ${currency}) AS paid
  FROM "User" u WHERE u.id = ${id}`;

@Injectable()
export class PrismaAccountDetailReader implements AccountDetailReader {
  constructor(private readonly prisma: PrismaService) {}

  async read(id: string): Promise<AdminUserDetail | null> {
    const currency = ENV.PLATFORM_CURRENCY;
    const [row] = await this.prisma.$queryRaw<AccountDetailRow[]>(userDetailSql(id, currency));
    if (!row) return null;
    const amount = row.paid.toFixed(currencyDigits(currency));
    return {
      ...toAccount(row),
      phone: row.phone,
      trips: row.trips,
      totalPaid: { amount, currency },
    };
  }
}
