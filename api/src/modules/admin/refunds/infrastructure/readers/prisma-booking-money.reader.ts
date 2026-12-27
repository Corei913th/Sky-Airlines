import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma } from '@prisma/client';
import type { AdminBookingMoney } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { money } from '../../../infrastructure/persistence/prisma/mappers/admin-payment.mapper';
import { BookingMoneyReader } from '../../application/queries/booking-money.reader';

@Injectable()
export class PrismaBookingMoneyReader implements BookingMoneyReader {
  constructor(private readonly prisma: PrismaService) {}

  async read(bookingId: string): Promise<Omit<AdminBookingMoney, 'cancellation'>> {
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
}
