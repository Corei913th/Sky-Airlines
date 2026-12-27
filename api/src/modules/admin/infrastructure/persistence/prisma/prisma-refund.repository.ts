import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma, RefundReason, RefundStatus } from '@prisma/client';
import {
  type AdminBookingMoney,
  type AdminPage,
  type AdminRefundRow,
  type AdminRefundsQuery,
  BookingStatus,
  type RecordRefundDto,
  AuditAction,
} from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { RefundOutcome, RefundRepository } from '../../../domain/repositories/refund.repository';
import { CUSTOMER_COLUMNS, type CustomerRow, customerOf } from './mappers/admin-customer.mapper';
import { money } from './mappers/admin-payment.mapper';
import { likePattern } from './queries/like-pattern';

// Adds to what was refunded only while it stays within what was paid: one statement, no race.
const reserveSql = (bookingId: string, amount: string) => Prisma.sql`
  UPDATE "Payment" SET "amountRefunded" = "amountRefunded" + ${amount}::numeric, "updatedAt" = now()
  WHERE "bookingId" = ${bookingId} AND status::text = ${PaymentStatus.SUCCEEDED}
    AND "amountPaid" - "amountRefunded" >= ${amount}::numeric
    AND NOT EXISTS (SELECT 1 FROM "Booking" b WHERE b.id = "bookingId" AND b.status::text IN
      (${BookingStatus.PENDING}, ${BookingStatus.CONFIRMING}))
  RETURNING id, currency, (SELECT b.status::text FROM "Booking" b WHERE b.id = "bookingId") AS booking`;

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

interface Reserved {
  id: string;
  currency: string;
  booking: BookingStatus;
}

const UNIQUE_VIOLATION = 'P2002';

@Injectable()
export class PrismaRefundRepository implements RefundRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: AdminRefundsQuery): Promise<AdminPage<AdminRefundRow>> {
    const [rows, [{ total }]] = await Promise.all([
      this.prisma.$queryRaw<ListedRow[]>(listSql(query)),
      this.prisma.$queryRaw<[{ total: number }]>(
        Prisma.sql`SELECT count(*)::int AS total ${listedSql(query)}`,
      ),
    ]);
    return { items: rows.map(toRefundRow), total, pageSize: query.perPage };
  }

  async of(bookingId: string): Promise<Omit<AdminBookingMoney, 'cancellation'>> {
    const payments = await this.prisma.payment.findMany({
      where: { bookingId, status: PaymentStatus.SUCCEEDED },
      include: { refunds: { orderBy: { createdAt: 'desc' } } },
    });
    const currency = payments[0]?.currency ?? ENV.PLATFORM_CURRENCY;
    const left = payments.reduce(
      (sum, payment) => sum.plus(payment.amountPaid).minus(payment.amountRefunded),
      new Prisma.Decimal(0),
    );
    return {
      refunds: payments
        .flatMap((payment) => payment.refunds)
        .map((refund) => ({
          amount: money(refund.amount, refund.currency),
          reference: refund.providerRefundId ?? refund.refundReference,
          createdAt: refund.createdAt.toISOString(),
        })),
      refundable: money(left, currency),
    };
  }

  async record(
    bookingId: string,
    authorId: string,
    { amount, reference }: RecordRefundDto,
  ): Promise<RefundOutcome> {
    try {
      return await this.prisma.$transaction(async (db) => {
        const [payment] = await db.$queryRaw<Reserved[]>(reserveSql(bookingId, amount));
        if (!payment) return RefundOutcome.TOO_MUCH;
        const cancelled = payment.booking === BookingStatus.CANCELLED;
        await db.refund.create({
          data: {
            paymentId: payment.id,
            refundReference: `rfd_${crypto.randomUUID()}`,
            // The provider's reference is recorded once: a double click changes nothing.
            idempotencyKey: `manual_${reference}`,
            providerRefundId: reference,
            amount,
            currency: payment.currency,
            status: RefundStatus.SUCCEEDED,
            reason: cancelled ? RefundReason.CANCELLATION : RefundReason.MANUAL,
            metadata: { by: authorId },
            completedAt: new Date(),
          },
        });
        await db.auditEntry.create({
          data: {
            action: AuditAction.REFUND_RECORDED,
            authorId,
            bookingId,
            detail: `${Number(amount).toLocaleString('fr-FR')} ${payment.currency} · ${reference}`,
          },
        });
        return RefundOutcome.RECORDED;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === UNIQUE_VIOLATION)
        return RefundOutcome.DUPLICATE;
      throw error;
    }
  }
}
