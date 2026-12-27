import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma, RefundReason, RefundStatus } from '@prisma/client';
import {
  type AdminBookingMoney,
  BookingStatus,
  type RecordRefundDto,
} from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { RefundOutcome, RefundRepository } from '../../../domain/repositories/refund.repository';
import { money } from './mappers/admin-payment.mapper';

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
        return RefundOutcome.RECORDED;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === UNIQUE_VIOLATION)
        return RefundOutcome.DUPLICATE;
      throw error;
    }
  }
}
