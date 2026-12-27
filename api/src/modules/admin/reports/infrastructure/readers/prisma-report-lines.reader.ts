import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { AdminReportQuery } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { localBounds } from '../../../infrastructure/persistence/prisma/queries/sales-period';
import { type ReportLine, ReportLinesReader } from '../../application/queries/report-lines.reader';
import { type LineRow, toReportLine } from '../mappers/report.mapper';
import { type Bounds, FEE, paidPayments } from './paid-payments.sql';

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
export class PrismaReportLinesReader implements ReportLinesReader {
  constructor(private readonly prisma: PrismaService) {}

  async read({ from, to }: AdminReportQuery): Promise<ReportLine[]> {
    const rows = await this.prisma.$queryRaw<LineRow[]>(linesSql(localBounds(from, to)));
    return rows.map(toReportLine);
  }
}
