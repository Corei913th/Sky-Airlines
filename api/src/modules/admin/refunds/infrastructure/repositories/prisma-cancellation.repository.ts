import { Injectable } from '@nestjs/common';
import { AuditAction, BookingStatus } from '@sky-airlines/contracts';
import { CancellationStatus } from '@prisma/client';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type { FlightCancellation } from '../../../../flights/domain/flight-cancellation';
import { CancellationRepository } from '../../domain/cancellation.repository';

const toColumns = (quote: FlightCancellation) => ({
  duffelCancellationId: quote.id,
  refundAmount: quote.refund?.amount ?? null,
  refundCurrency: quote.refund?.currency ?? null,
  refundTo: quote.refundTo,
});

// Far longer than the airline takes to answer: only a claim left by a crash gets this old.
const CLAIM_MS = 5 * 60_000;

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

  async saveQuote(bookingId: string, quote: FlightCancellation): Promise<void> {
    const data = toColumns(quote);
    await this.prisma.bookingCancellation.upsert({
      // A confirmed cancellation is never overwritten by a late quote.
      where: { bookingId, status: CancellationStatus.PENDING },
      create: { bookingId, ...data },
      update: data,
    });
  }

  async claim(bookingId: string, quoteId: string): Promise<boolean> {
    // One statement checks and takes: of simultaneous callers, only one gets it.
    const { count } = await this.prisma.bookingCancellation.updateMany({
      where: {
        bookingId,
        duffelCancellationId: quoteId,
        status: CancellationStatus.PENDING,
        OR: [{ claimedAt: null }, { claimedAt: { lt: new Date(Date.now() - CLAIM_MS) } }],
      },
      data: { claimedAt: new Date() },
    });
    return count > 0;
  }

  async release(bookingId: string): Promise<void> {
    await this.prisma.bookingCancellation.updateMany({
      where: { bookingId },
      data: { claimedAt: null },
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
