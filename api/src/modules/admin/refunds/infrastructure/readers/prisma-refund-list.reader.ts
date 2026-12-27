import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma } from '@prisma/client';
import {
  type AdminPage,
  type AdminRefundRow,
  type AdminRefundsQuery,
  BookingStatus,
} from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import {
  CUSTOMER_COLUMNS,
  type CustomerRow,
  customerOf,
} from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';
import { money } from '../../../infrastructure/persistence/prisma/mappers/admin-payment.mapper';
import { likePattern } from '../../../infrastructure/persistence/prisma/queries/like-pattern';
import { RefundListReader } from '../../application/queries/refund-list.reader';

// What was paid and refunded per booking, for the bookings that lost their ticket or gave money back.
const listedSql = ({ q }: AdminRefundsQuery) => {
  const match = q ? likePattern(q) : null;
  return Prisma.sql`
    FROM "Booking" b
    JOIN "User" u ON u.id = b."userId"
    CROSS JOIN LATERAL (
      SELECT COALESCE(sum(p."amountPaid"), 0) AS paid, COALESCE(sum(p."amountRefunded"), 0) AS refunded
      FROM "Payment" p WHERE p."bookingId" = b.id AND p.status::text = ${PaymentStatus.SUCCEEDED}) m
    WHERE (m.refunded > 0
      OR (m.paid > 0 AND b.status::text IN (${BookingStatus.FAILED}, ${BookingStatus.CANCELLED}, ${BookingStatus.EXPIRED}))
      OR b."cancelledAt" IS NOT NULL)
    ${match ? Prisma.sql`AND (b."bookingReference" ILIKE ${match} OR u.email ILIKE ${match})` : Prisma.empty}`;
};

const listSql = (query: AdminRefundsQuery) => Prisma.sql`
  SELECT b.id AS "bookingId", b."bookingReference" AS reference, b.status::text AS status, b.currency,
         b."cancelledAt", m.paid, m.refunded, ${CUSTOMER_COLUMNS}
  ${listedSql(query)}
  ORDER BY (m.paid > m.refunded) DESC, COALESCE(b."cancelledAt", b."createdAt") DESC, b.id
  LIMIT ${query.perPage} OFFSET ${(query.page - 1) * query.perPage}`;

interface ListedRow extends CustomerRow {
  bookingId: string;
  reference: string | null;
  status: BookingStatus;
  currency: string;
  cancelledAt: Date | null;
  paid: Prisma.Decimal;
  refunded: Prisma.Decimal;
}

const toRefundRow = (row: ListedRow): AdminRefundRow => ({
  bookingId: row.bookingId,
  reference: row.reference,
  status: row.status,
  customer: customerOf(row),
  paid: money(row.paid, row.currency),
  refunded: money(row.refunded, row.currency),
  left: money(row.paid.minus(row.refunded), row.currency),
  cancelledAt: row.cancelledAt?.toISOString() ?? null,
});

@Injectable()
export class PrismaRefundListReader implements RefundListReader {
  constructor(private readonly prisma: PrismaService) {}

  async read(query: AdminRefundsQuery): Promise<AdminPage<AdminRefundRow>> {
    const [rows, [{ total }]] = await Promise.all([
      this.prisma.$queryRaw<ListedRow[]>(listSql(query)),
      this.prisma.$queryRaw<[{ total: number }]>(
        Prisma.sql`SELECT count(*)::int AS total ${listedSql(query)}`,
      ),
    ]);
    return { items: rows.map(toRefundRow), total, pageSize: query.perPage };
  }
}
