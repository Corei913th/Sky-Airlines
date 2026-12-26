import { Injectable } from '@nestjs/common';
import { type PaymentAttempt, Prisma } from '@prisma/client';
import type { AdminPage, AdminPaymentRow, AdminPaymentsQuery } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AdminPaymentRepository } from '../../../domain/repositories/admin-payment.repository';
import { toAdminPayment } from './mappers/admin-payment.mapper';
import { CUSTOMER_COLUMNS, type CustomerRow, customerOf } from './mappers/admin-customer.mapper';
import { likePattern } from './queries/like-pattern';

type Row = PaymentAttempt & CustomerRow & { bookingId: string; bookingReference: string | null };

// The only sorts allowed: a column name can never be a bound parameter, so it never comes from the request.
const ORDER_BY: Record<AdminPaymentsQuery['sort'], Prisma.Sql> = {
  'createdAt.desc': Prisma.sql`a."createdAt" DESC`,
  'createdAt.asc': Prisma.sql`a."createdAt" ASC`,
  'amount.desc': Prisma.sql`a.amount DESC`,
  'amount.asc': Prisma.sql`a.amount ASC`,
};

// An attempt, up to who pays: attempt → payment → booking → customer.
const FROM = Prisma.sql`
  FROM "PaymentAttempt" a
  JOIN "Payment" p ON p.id = a."paymentId"
  JOIN "Booking" b ON b.id = p."bookingId"
  JOIN "User" u ON u.id = b."userId"`;

// Filters shared by the page and its total; `q` matches either reference, the booking or the e-mail.
const where = ({ q, status, method, customerId }: AdminPaymentsQuery) => {
  const match = q ? likePattern(q) : null;
  return Prisma.sql`
    WHERE TRUE
    ${customerId ? Prisma.sql`AND b."userId" = ${customerId}` : Prisma.empty}
    ${status ? Prisma.sql`AND a.status = ${status}::"PaymentAttemptStatus"` : Prisma.empty}
    ${method ? Prisma.sql`AND a.method = ${method}::"PaymentMethod"` : Prisma.empty}
    ${
      match
        ? Prisma.sql`AND (a."attemptReference" ILIKE ${match} OR a."providerTransactionId" ILIKE ${match}
                          OR b."bookingReference" ILIKE ${match} OR u.email ILIKE ${match})`
        : Prisma.empty
    }`;
};

// Every match, for the pager.
const paymentCountSql = (query: AdminPaymentsQuery) =>
  Prisma.sql`SELECT count(*)::int AS total ${FROM} ${where(query)}`;

// One page of attempts, each with its booking and customer.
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
