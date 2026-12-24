import { Injectable } from '@nestjs/common';
import type { PaymentAttempt } from '@prisma/client';
import type { AdminPage, AdminPaymentRow, AdminPaymentsQuery } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AdminPaymentRepository } from '../../../domain/repositories/admin-payment.repository';
import { toAdminPayment } from './mappers/admin-payment.mapper';
import { Prisma } from '@prisma/client';
import { CUSTOMER_COLUMNS, type CustomerRow, customerOf } from './mappers/admin-customer.mapper';
import { likePattern } from './queries/like-pattern';

type Row = PaymentAttempt & CustomerRow & { bookingId: string; bookingReference: string | null };

const ORDER_BY: Record<AdminPaymentsQuery['sort'], Prisma.Sql> = {
  'createdAt.desc': Prisma.sql`a."createdAt" DESC`,
  'createdAt.asc': Prisma.sql`a."createdAt" ASC`,
  'amount.desc': Prisma.sql`a.amount DESC`,
  'amount.asc': Prisma.sql`a.amount ASC`,
};

const FROM = Prisma.sql`
  FROM "PaymentAttempt" a
  JOIN "Payment" p ON p.id = a."paymentId"
  JOIN "Booking" b ON b.id = p."bookingId"
  JOIN "User" u ON u.id = b."userId"`;

const where = ({ q, status, method }: AdminPaymentsQuery) => {
  const match = q ? likePattern(q) : null;
  return Prisma.sql`
    WHERE TRUE
    ${status ? Prisma.sql`AND a.status = ${status}::"PaymentAttemptStatus"` : Prisma.empty}
    ${method ? Prisma.sql`AND a.method = ${method}::"PaymentMethod"` : Prisma.empty}
    ${
      match
        ? Prisma.sql`AND (a."attemptReference" ILIKE ${match} OR a."providerTransactionId" ILIKE ${match}
                          OR b."bookingReference" ILIKE ${match} OR u.email ILIKE ${match})`
        : Prisma.empty
    }`;
};

const paymentCountSql = (query: AdminPaymentsQuery) =>
  Prisma.sql`SELECT count(*)::int AS total ${FROM} ${where(query)}`;

const paymentPageSql = (query: AdminPaymentsQuery) => Prisma.sql`
  SELECT a.*, b.id AS "bookingId", b."bookingReference", ${CUSTOMER_COLUMNS}
  ${FROM} ${where(query)}
  ORDER BY ${ORDER_BY[query.sort]}, a.id
  LIMIT ${query.perPage} OFFSET ${(query.page - 1) * query.perPage}`;

@Injectable()
export class PrismaAdminPaymentRepository implements AdminPaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: AdminPaymentsQuery): Promise<AdminPage<AdminPaymentRow>> {
    const [rows, [{ total }]] = await Promise.all([
      this.prisma.$queryRaw<Row[]>(paymentPageSql(query)),
      this.prisma.$queryRaw<[{ total: number }]>(paymentCountSql(query)),
    ]);
    const items = rows.map((row) => ({
      ...toAdminPayment(row),
      bookingId: row.bookingId,
      bookingReference: row.bookingReference,
      customer: customerOf(row),
    }));
    return { items, total, pageSize: query.perPage };
  }
}
