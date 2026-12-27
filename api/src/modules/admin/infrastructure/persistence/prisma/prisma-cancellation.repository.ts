import { Injectable } from '@nestjs/common';
import { type AdminCancellation, AuditAction, BookingStatus } from '@sky-airlines/contracts';
import { CancellationStatus } from '@prisma/client';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type { FlightCancellation } from '../../../../flights/domain/flight-cancellation';
import { CancellationRepository } from '../../../domain/repositories/cancellation.repository';
import { money } from './mappers/admin-payment.mapper';

const toColumns = (quote: FlightCancellation) => ({
  duffelCancellationId: quote.id,
  refundAmount: quote.refund?.amount ?? null,
  refundCurrency: quote.refund?.currency ?? null,
  refundTo: quote.refundTo,
});

@Injectable()
export class PrismaCancellationRepository implements CancellationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async orderOf(bookingId: string): Promise<string | null> {
    const booking = await this.prisma.booking.findFirst({
      where: { id: bookingId, status: BookingStatus.CONFIRMED },
      select: { duffelOrderId: true },
    });
    return booking?.duffelOrderId ?? null;
  }

  async find(bookingId: string): Promise<AdminCancellation | null> {
    const row = await this.prisma.bookingCancellation.findUnique({ where: { bookingId } });
    if (!row?.duffelCancellationId) return null;
    const { refundAmount, refundCurrency } = row;
    return {
      quoteId: row.duffelCancellationId,
      supplierRefund: refundAmount && refundCurrency ? money(refundAmount, refundCurrency) : null,
      refundTo: row.refundTo,
      confirmedAt: row.confirmedAt?.toISOString() ?? null,
    };
  }

  async saveQuote(bookingId: string, quote: FlightCancellation): Promise<void> {
    const data = toColumns(quote);
    await this.prisma.bookingCancellation.upsert({
      // A confirmed cancellation is never overwritten by a late quote.
      where: { bookingId, status: CancellationStatus.PENDING },
      create: { bookingId, ...data },
      update: data,
    });
  }

  async complete(
    bookingId: string,
    confirmed: FlightCancellation,
    authorId: string,
  ): Promise<void> {
    const now = new Date();
    await this.prisma.$transaction(async (db) => {
      await db.bookingCancellation.updateMany({
        where: { bookingId, status: CancellationStatus.PENDING },
        data: { ...toColumns(confirmed), status: CancellationStatus.CONFIRMED, confirmedAt: now },
      });
      const { count } = await db.booking.updateMany({
        where: { id: bookingId, status: BookingStatus.CONFIRMED },
        data: { status: BookingStatus.CANCELLED, cancelledAt: now },
      });
      if (count === 0) return;
      await db.auditEntry.create({
        data: { action: AuditAction.BOOKING_CANCELLED, authorId, bookingId },
      });
    });
  }
}
