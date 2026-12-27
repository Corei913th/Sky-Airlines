import { Injectable } from '@nestjs/common';
import { type PaymentAttempt, PaymentStatus, Prisma } from '@prisma/client';
import {
  type AdminPage,
  type AdminPaymentDetail,
  type AdminPaymentRow,
  type AdminPaymentsQuery,
  BookingStatus,
  PaymentAttemptStatus,
} from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AdminPaymentRepository } from '../../../domain/repositories/admin-payment.repository';
import { money, toAdminPayment } from './mappers/admin-payment.mapper';
import { CUSTOMER_COLUMNS, type CustomerRow, customerOf } from './mappers/admin-customer.mapper';
import { ORDER_UNKNOWN_MS, UNCONFIRMED_MS } from './queries/case-delays';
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

// NotchPay's word for "the money was taken".
const CAPTURED_EVENT = 'payment.complete';

const taken = (attempt: Prisma.Sql) =>
  Prisma.sql`${attempt}.status::text = ${PaymentAttemptStatus.SUCCEEDED}`;

/**
 * Where an attempt's money and its booking disagree. A booking being confirmed is given the same
 * delays as the to-do list, so a ticket being issued is not flagged.
 */
const mismatchSql = (now: number) => {
  const booking = (...statuses: BookingStatus[]) =>
    Prisma.sql`b.status::text IN (${Prisma.join(statuses)})`;
  const closed = booking(BookingStatus.FAILED, BookingStatus.CANCELLED, BookingStatus.EXPIRED);
  const late = Prisma.sql`(
    (${booking(BookingStatus.PENDING)} AND a."completedAt" < ${new Date(now - UNCONFIRMED_MS)})
    OR (${booking(BookingStatus.CONFIRMING)} AND b."updatedAt" < ${new Date(now - ORDER_UNKNOWN_MS)}))`;
  const twice = Prisma.sql`EXISTS (SELECT 1 FROM "PaymentAttempt" o
    WHERE o."paymentId" = a."paymentId" AND o.id <> a.id AND ${taken(Prisma.sql`o`)})`;
  // Taken according to the provider, refused by us: too little, or the wrong currency.
  const refused = Prisma.sql`EXISTS (SELECT 1 FROM "PaymentEvent" e
    WHERE e."attemptId" = a.id AND e.type = ${CAPTURED_EVENT})`;

  return Prisma.sql`(
    (${taken(Prisma.sql`a`)} AND ((${closed} AND p."amountRefunded" < p."amountPaid") OR ${late} OR ${twice}))
    OR (NOT (${taken(Prisma.sql`a`)}) AND ${refused})
    OR (${booking(BookingStatus.CONFIRMED)} AND p.status::text <> ${PaymentStatus.SUCCEEDED}))`;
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

// One attempt with its booking, the money received and whether the two agree.
const paymentDetailSql = (reference: string) => Prisma.sql`
  SELECT a.*, b.id AS "bookingId", b."bookingReference", b.status::text AS "bookingStatus",
         b."customerTotalAmount" AS total, b.currency AS "bookingCurrency",
         (SELECT COALESCE(sum(o.amount), 0) FROM "PaymentAttempt" o
          WHERE o."paymentId" = p.id AND ${taken(Prisma.sql`o`)}) AS received,
         ${mismatchSql(Date.now())} AS mismatch, ${CUSTOMER_COLUMNS}
  ${FROM}
  WHERE a."attemptReference" = ${reference}`;

interface DetailRow extends Row {
  bookingStatus: BookingStatus;
  total: Prisma.Decimal;
  bookingCurrency: string;
  received: Prisma.Decimal;
  mismatch: boolean;
}

const toRow = (row: Row): AdminPaymentRow => ({
  ...toAdminPayment(row),
  bookingId: row.bookingId,
  bookingReference: row.bookingReference,
  customer: customerOf(row),
});

@Injectable()
export class PrismaAdminPaymentRepository implements AdminPaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: AdminPaymentsQuery): Promise<AdminPage<AdminPaymentRow>> {
    const [rows, [{ total }]] = await Promise.all([
      this.prisma.$queryRaw<Row[]>(paymentPageSql(query)),
      this.prisma.$queryRaw<[{ total: number }]>(paymentCountSql(query)),
    ]);
    return { items: rows.map(toRow), total, pageSize: query.perPage };
  }

  async findByReference(reference: string): Promise<AdminPaymentDetail | null> {
    const [row] = await this.prisma.$queryRaw<DetailRow[]>(paymentDetailSql(reference));
    if (!row) return null;
    const [events, others] = await Promise.all([
      this.prisma.paymentEvent.findMany({
        where: { attemptId: row.id },
        select: { type: true, occurredAt: true },
        orderBy: { occurredAt: 'asc' },
      }),
      this.prisma.paymentAttempt.findMany({
        where: { paymentId: row.paymentId, id: { not: row.id } },
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    return {
      ...toRow(row),
      completedAt: row.completedAt?.toISOString() ?? null,
      booking: { status: row.bookingStatus, total: money(row.total, row.bookingCurrency) },
      paid: money(row.received, row.bookingCurrency),
      mismatch: row.mismatch,
      events: events.map((event) => ({
        type: event.type,
        occurredAt: event.occurredAt.toISOString(),
      })),
      others: others.map(toAdminPayment),
    };
  }
}
