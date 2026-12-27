import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type { Money } from '../../../../flights/domain/flight-offer';
import type { PayMethod, StartedAttempt } from '../../../domain/payment-attempt';
import type { GatewayPayment } from '../../../domain/payment-gateway';
import { PaymentRepository } from '../../../domain/payment.repository';
import { LIVE_ATTEMPT } from './live-attempt';
import { PaymentMethod as PrismaMethod, PaymentStatus } from '@prisma/client';
import { PaymentMethod } from '@sky-airlines/contracts';

@Injectable()
export class PrismaPaymentRepository implements PaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Two ON CONFLICT DO NOTHING inserts (one payment per booking, one live attempt per payment): no check-then-insert race.
  startAttempt(
    bookingId: string,
    amount: Money,
    method: PayMethod,
  ): Promise<StartedAttempt | null> {
    const paymentReference = `pay_${bookingId}`;

    return this.prisma.$transaction(async (tx) => {
      // Locks the booking while the attempt is written: a cancellation cannot slip in between.
      const { count: pending } = await tx.booking.updateMany({
        where: { id: bookingId, status: 'PENDING' },
        data: { status: 'PENDING' },
      });
      if (pending === 0) return null;

      await tx.payment.createMany({
        data: [{ bookingId, paymentReference, amount: amount.amount, currency: amount.currency }],
        skipDuplicates: true,
      });
      const payment = await tx.payment.findUniqueOrThrow({ where: { paymentReference } });
      if (payment.status === PaymentStatus.SUCCEEDED) return null;

      const reference = randomUUID();
      const { count } = await tx.paymentAttempt.createMany({
        data: [
          {
            paymentId: payment.id,
            attemptReference: reference,
            idempotencyKey: reference,
            provider: ENV.PAYMENT_PROVIDER,
            method,
            amount: amount.amount,
            currency: amount.currency,
          },
        ],
        skipDuplicates: true,
      });
      // Dated by the attempt that was accepted: a repeated request keeps the first date.
      if (count === 1) {
        await tx.booking.updateMany({
          where: { id: bookingId },
          data: { termsAcceptedAt: new Date() },
        });
      }
      const attempt = await tx.paymentAttempt.findFirstOrThrow({
        where: count ? { attemptReference: reference } : { paymentId: payment.id, ...LIVE_ATTEMPT },
      });
      return {
        id: attempt.id,
        reference: attempt.attemptReference,
        method:
          attempt.method === PrismaMethod.MOBILE_MONEY
            ? PaymentMethod.MOBILE_MONEY
            : PaymentMethod.CARD,
        authorizationUrl: readAuthorizationUrl(attempt.metadata),
        created: count === 1,
      };
    });
  }

  async recordInitialization(attemptId: string, payment: GatewayPayment): Promise<void> {
    await this.prisma.paymentAttempt.update({
      where: { id: attemptId },
      data: {
        providerTransactionId: payment.providerReference,
        metadata: { authorizationUrl: payment.authorizationUrl },
      },
    });
  }

  async failAttempt(attemptId: string, message: string): Promise<void> {
    await this.prisma.paymentAttempt.updateMany({
      where: { id: attemptId, ...LIVE_ATTEMPT },
      data: { status: 'FAILED', failureMessage: message, completedAt: new Date() },
    });
  }
}

// The page the gateway gave for an attempt is kept in its metadata.
function readAuthorizationUrl(metadata: unknown): string | null {
  if (typeof metadata !== 'object' || metadata === null) return null;
  const url = (metadata as { authorizationUrl?: unknown }).authorizationUrl;
  return typeof url === 'string' ? url : null;
}
