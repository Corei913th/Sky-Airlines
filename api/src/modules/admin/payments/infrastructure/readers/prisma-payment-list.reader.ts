import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { AdminPage, AdminPaymentRow, AdminPaymentsQuery } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { CUSTOMER_COLUMNS } from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';
import { likePattern } from '../../../infrastructure/persistence/prisma/queries/like-pattern';
import { PaymentListReader } from '../../application/queries/payment-list.reader';
import { type PaymentRow, toRow } from '../mappers/payment-row.mapper';
import { FROM, mismatchSql } from './attempts.sql';

// The only sorts allowed: a column name can never be a bound parameter, so it never comes from the request.
const ORDER_BY: Record<AdminPaymentsQuery['sort'], Prisma.Sql> = {
  'createdAt.desc': Prisma.sql`a."createdAt" DESC`,
  'createdAt.asc': Prisma.sql`a."createdAt" ASC`,
  'amount.desc': Prisma.sql`a.amount DESC`,
  'amount.asc': Prisma.sql`a.amount ASC`,
};

// Filters shared by the page and its total; `q` matches either reference, the booking or the e-mail.
const where = ({ q, status, method, customerId, mismatch }: AdminPaymentsQuery) => {
  const match = q ? likePattern(q) : null;
  return Prisma.sql`
    WHERE TRUE
    ${mismatch ? Prisma.sql`AND ${mismatchSql(Date.now())}` : Prisma.empty}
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
export class PrismaPaymentListReader implements PaymentListReader {
  constructor(private readonly prisma: PrismaService) {}

  async read(query: AdminPaymentsQuery): Promise<AdminPage<AdminPaymentRow>> {
    const [rows, [{ total }]] = await Promise.all([
      this.prisma.$queryRaw<PaymentRow[]>(paymentPageSql(query)),
      this.prisma.$queryRaw<[{ total: number }]>(paymentCountSql(query)),
    ]);
    return { items: rows.map(toRow), total, pageSize: query.perPage };
  }
}
