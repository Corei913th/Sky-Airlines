import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { AdminPaymentDetail, BookingStatus } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { CUSTOMER_COLUMNS } from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';
import {
  money,
  toAdminPayment,
} from '../../../infrastructure/persistence/prisma/mappers/admin-payment.mapper';
import { PaymentDetailReader } from '../../application/queries/payment-detail.reader';
import { type PaymentRow, toRow } from '../mappers/payment-row.mapper';
import { FROM, mismatchSql, taken } from './attempts.sql';

// One attempt with its booking, the money received and whether the two agree.
const paymentDetailSql = (reference: string) => Prisma.sql`
  SELECT a.*, b.id AS "bookingId", b."bookingReference", b.status::text AS "bookingStatus",
         b."customerTotalAmount" AS total, b.currency AS "bookingCurrency",
         (SELECT COALESCE(sum(o.amount), 0) FROM "PaymentAttempt" o
          WHERE o."paymentId" = p.id AND ${taken(Prisma.sql`o`)}) AS received,
         ${mismatchSql(Date.now())} AS mismatch, ${CUSTOMER_COLUMNS}
  ${FROM}
  WHERE a."attemptReference" = ${reference}`;

interface DetailRow extends PaymentRow {
  bookingStatus: BookingStatus;
  total: Prisma.Decimal;
  bookingCurrency: string;
  received: Prisma.Decimal;
  mismatch: boolean;
}

@Injectable()
export class PrismaPaymentDetailReader implements PaymentDetailReader {
  constructor(private readonly prisma: PrismaService) {}

  async read(reference: string): Promise<AdminPaymentDetail | null> {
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
