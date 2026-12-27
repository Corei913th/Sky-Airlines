import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma, RefundReason, RefundStatus } from '@prisma/client';
import { AuditAction, BookingStatus, type RecordRefundDto } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { RefundOutcome, RefundRepository } from '../../domain/refund.repository';

// Adds to what was refunded only while it stays within what was paid: one statement, no race.
const reserveSql = (bookingId: string, amount: string) => Prisma.sql`
  UPDATE "Payment" SET "amountRefunded" = "amountRefunded" + ${amount}::numeric, "updatedAt" = now()
  WHERE "bookingId" = ${bookingId} AND status::text = ${PaymentStatus.SUCCEEDED}
    AND "amountPaid" - "amountRefunded" >= ${amount}::numeric
    AND NOT EXISTS (SELECT 1 FROM "Booking" b WHERE b.id = "bookingId" AND b.status::text IN
      (${BookingStatus.PENDING}, ${BookingStatus.CONFIRMING}))
  RETURNING id, currency, (SELECT b.status::text FROM "Booking" b WHERE b.id = "bookingId") AS booking`;

interface Reserved {
  id: string;
  currency: string;
  booking: BookingStatus;
}

const UNIQUE_VIOLATION = 'P2002';

@Injectable()
export class PrismaRefundRepository implements RefundRepository {
  constructor(private readonly prisma: PrismaService) {}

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
