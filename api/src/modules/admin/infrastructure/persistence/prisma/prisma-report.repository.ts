import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma } from '@prisma/client';
import {
  type AdminReport,
  type AdminReportQuery,
  PaymentAttemptStatus,
} from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { type ReportLine, ReportRepository } from '../../../domain/repositories/report.repository';
import {
  type LineRow,
  type MethodRow,
  type MoneyRow,
  toMethod,
  toMoney,
  toReportLine,
} from './mappers/report.mapper';
import { localBounds } from './queries/sales-period';

const TOP = 5;
type Bounds = ReturnType<typeof localBounds>;

const within = (column: Prisma.Sql, { from, until }: Bounds) =>
  Prisma.sql`${column} >= ${from} AND ${column} < ${until}`;

// The tickets sold in the period that are still sold.
const sold = (bounds: Bounds) => Prisma.sql`
  ${within(Prisma.sql`b."confirmedAt"`, bounds)} AND b."cancelledAt" IS NULL
  AND b.currency = ${ENV.PLATFORM_CURRENCY}`;

// Payments that succeeded in the period: the base of every money figure.
const paidPayments = (bounds: Bounds) => Prisma.sql`
  p.status::text = ${PaymentStatus.SUCCEEDED} AND p.currency = ${ENV.PLATFORM_CURRENCY}
  AND ${within(Prisma.sql`p."completedAt"`, bounds)}`;

// Our fee on a ticket that is still sold.
const FEE = Prisma.sql`CASE WHEN b."confirmedAt" IS NOT NULL AND b."cancelledAt" IS NULL
  THEN b."platformFeeAmount" ELSE 0 END`;

// Same payments as the export, so both give the same totals.
const moneySql = (bounds: Bounds) => Prisma.sql`
  SELECT COALESCE(sum(p."amountPaid"), 0) AS collected,
         COALESCE(sum(p."amountRefunded"), 0) AS refunded,
         COALESCE(sum(${FEE}), 0) AS fees
  FROM "Payment" p
  JOIN "Booking" b ON b.id = p."bookingId"
  WHERE ${paidPayments(bounds)}`;

// Where people go: the arrival of the outbound journey.
const destinationsSql = (bounds: Bounds) => Prisma.sql`
  SELECT s."destinationName" AS label, count(*)::int AS count
  FROM "Booking" b
  CROSS JOIN LATERAL (SELECT "destinationName" FROM "BookingSlice"
                      WHERE "bookingId" = b.id ORDER BY "departureAt" LIMIT 1) s
  WHERE ${sold(bounds)}
  GROUP BY label ORDER BY count DESC, label LIMIT ${TOP}`;

// Tickets sold per airline; a ticket with several flights counts once.
const airlinesSql = (bounds: Bounds) => Prisma.sql`
  SELECT COALESCE(g."marketingCarrierName", g."marketingCarrierCode") AS label,
         count(DISTINCT b.id)::int AS count
  FROM "Booking" b
  JOIN "BookingSlice" s ON s."bookingId" = b.id
  JOIN "BookingSegment" g ON g."sliceId" = s.id
  WHERE ${sold(bounds)}
  GROUP BY label ORDER BY count DESC, label LIMIT ${TOP}`;

// Of the bookings created in the period, how many were paid, then confirmed.
const funnelSql = (bounds: Bounds) => Prisma.sql`
  SELECT count(*)::int AS created,
         count(*) FILTER (WHERE EXISTS (SELECT 1 FROM "Payment" p WHERE p."bookingId" = b.id
           AND p.status::text = ${PaymentStatus.SUCCEEDED}))::int AS paid,
         count(b."confirmedAt")::int AS confirmed
  FROM "Booking" b WHERE ${within(Prisma.sql`b."createdAt"`, bounds)}`;

// Per payment method: attempts, successes and money taken, dated when the money arrived.
const methodsSql = (bounds: Bounds) => {
  const succeeded = Prisma.sql`a.status::text = ${PaymentAttemptStatus.SUCCEEDED}`;
  return Prisma.sql`
    SELECT a.method::text AS method, count(*)::int AS attempts,
           count(*) FILTER (WHERE ${succeeded})::int AS succeeded,
           COALESCE(sum(a.amount) FILTER (WHERE ${succeeded}), 0) AS collected
    FROM "PaymentAttempt" a
    WHERE a.currency = ${ENV.PLATFORM_CURRENCY} AND ${within(Prisma.sql`COALESCE(a."completedAt", a."createdAt")`, bounds)}
    GROUP BY a.method ORDER BY attempts DESC`;
};

// One line per payment of the period, for the accounting export.
const linesSql = (bounds: Bounds) => Prisma.sql`
  SELECT p."completedAt" AS "paidOn", COALESCE(b."bookingReference", b.id) AS reference, u.email,
         (SELECT string_agg(s."originCode" || '-' || s."destinationCode", ' / ' ORDER BY s."departureAt")
          FROM "BookingSlice" s WHERE s."bookingId" = b.id) AS route,
         b.status::text AS status, p."amountPaid" AS paid, p."amountRefunded" AS refunded,
         ${FEE} AS fee,
         p.currency
  FROM "Payment" p
  JOIN "Booking" b ON b.id = p."bookingId"
  JOIN "User" u ON u.id = b."userId"
  WHERE ${paidPayments(bounds)}
  ORDER BY p."completedAt", p.id`;

@Injectable()
export class PrismaReportRepository implements ReportRepository {
  constructor(private readonly prisma: PrismaService) {}

  async summary({ from, to }: AdminReportQuery): Promise<AdminReport> {
    const bounds = localBounds(from, to);
    const [[totals], destinations, airlines, [funnel], methods] = await Promise.all([
      this.prisma.$queryRaw<[MoneyRow]>(moneySql(bounds)),
      this.prisma.$queryRaw<AdminReport['destinations']>(destinationsSql(bounds)),
      this.prisma.$queryRaw<AdminReport['airlines']>(airlinesSql(bounds)),
      this.prisma.$queryRaw<[AdminReport['funnel']]>(funnelSql(bounds)),
      this.prisma.$queryRaw<MethodRow[]>(methodsSql(bounds)),
    ]);
    return {
      ...toMoney(totals),
      destinations,
      airlines,
      funnel,
      methods: methods.map(toMethod),
    };
  }

  async lines({ from, to }: AdminReportQuery): Promise<ReportLine[]> {
    const rows = await this.prisma.$queryRaw<LineRow[]>(linesSql(localBounds(from, to)));
    return rows.map(toReportLine);
  }
}
