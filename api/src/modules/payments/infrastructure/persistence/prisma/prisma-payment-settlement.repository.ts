import { ENV } from '@/config/env';
import { PaymentMethod } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type { AttemptToSettle } from '../../../domain/payment-attempt';
import { GatewayOutcome, type GatewayEvent } from '../../../domain/payment-gateway';
import {
  PaymentSettlementRepository,
  Settlement,
} from '../../../domain/payment-settlement.repository';
import { LIVE_ATTEMPT } from './live-attempt';

@Injectable()
export class PrismaPaymentSettlementRepository implements PaymentSettlementRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAttempt(references: string[]): Promise<AttemptToSettle | null> {
    const attempt = await this.prisma.paymentAttempt.findFirst({
      where: {
        OR: [
          { attemptReference: { in: references } },
          { providerTransactionId: { in: references } },
        ],
      },
      include: { payment: true },
    });
    if (!attempt) return null;

    const { currency } = attempt;
    return {
      id: attempt.id,
      paymentId: attempt.paymentId,
      bookingId: attempt.payment.bookingId,
      amount: { amount: attempt.amount.toFixed(currencyDigits(currency)), currency },
    };
  }

  apply(event: GatewayEvent, attempt: AttemptToSettle): Promise<Settlement> {
    return this.prisma.$transaction(async (tx) => {
      // The event is recorded in the same transaction as its effect: a crash between the two cannot lose it.
      const { count } = await tx.paymentEvent.createMany({
        data: [
          {
            paymentId: attempt.paymentId,
            attemptId: attempt.id,
            type: event.type,
            providerEventId: event.id,
            payload: event.payload as Prisma.InputJsonValue,
            occurredAt: event.occurredAt,
          },
        ],
        skipDuplicates: true,
      });
      if (count === 0) return Settlement.DUPLICATE;

      const now = new Date();
      if (event.outcome === GatewayOutcome.SUCCEEDED) {
        const settled = await tx.paymentAttempt.updateMany({
          where: { id: attempt.id, status: { not: 'SUCCEEDED' } },
          data: { status: 'SUCCEEDED', completedAt: now },
        });
        if (settled.count === 0) return Settlement.IGNORED;

        // One statement: of two successes arriving together, only one settles the payment.
        const paid = await tx.payment.updateMany({
          where: { id: attempt.paymentId, status: { not: 'SUCCEEDED' } },
          data: { status: 'SUCCEEDED', amountPaid: attempt.amount.amount, completedAt: now },
        });
        if (paid.count === 0) return Settlement.PAID_TWICE;
      } else if (event.outcome === GatewayOutcome.FAILED) {
        await tx.paymentAttempt.updateMany({
          where: { id: attempt.id, ...LIVE_ATTEMPT },
          data: { status: 'FAILED', failureCode: event.type, completedAt: now },
        });
      }
      return event.outcome;
    });
  }

  async findLiveProviderReference(bookingId: string): Promise<string | null> {
    const attempt = await this.prisma.paymentAttempt.findFirst({
      // Only the collecting provider's attempts: another one's references mean nothing to it.
      where: {
        ...LIVE_ATTEMPT,
        provider: ENV.PAYMENT_PROVIDER,
        providerTransactionId: { not: null },
        payment: { bookingId },
      },
      select: { providerTransactionId: true },
    });
    return attempt?.providerTransactionId ?? null;
  }

  async failUnstarted(startedBefore: Date): Promise<void> {
    await this.prisma.paymentAttempt.updateMany({
      where: { ...LIVE_ATTEMPT, providerTransactionId: null, createdAt: { lt: startedBefore } },
      data: {
        status: 'FAILED',
        failureMessage: 'The provider never started this payment',
        completedAt: new Date(),
      },
    });
  }

  async failForgotten(providerReference: string, startedBefore: Date): Promise<void> {
    await this.prisma.paymentAttempt.updateMany({
      where: {
        ...LIVE_ATTEMPT,
        provider: ENV.PAYMENT_PROVIDER,
        // Never a mobile-money one: the payer may have approved a prompt whose answer we lost.
        method: PaymentMethod.CARD,
        providerTransactionId: providerReference,
        createdAt: { lt: startedBefore },
      },
      data: {
        status: 'FAILED',
        failureMessage: 'The provider does not know this payment',
        completedAt: new Date(),
      },
    });
  }

  async findStaleProviderReferences(startedBefore: Date, limit: number): Promise<string[]> {
    const attempts = await this.prisma.paymentAttempt.findMany({
      where: {
        ...LIVE_ATTEMPT,
        provider: ENV.PAYMENT_PROVIDER,
        providerTransactionId: { not: null },
        createdAt: { lt: startedBefore },
      },
      orderBy: { createdAt: 'asc' },
      select: { providerTransactionId: true },
      take: limit,
    });
    return attempts.flatMap((attempt) => attempt.providerTransactionId ?? []);
  }

  async findPaidBookingIds(settledBefore: Date): Promise<string[]> {
    const payments = await this.prisma.payment.findMany({
      where: {
        status: 'SUCCEEDED',
        completedAt: { lt: settledBefore },
        booking: { status: 'PENDING' },
      },
      orderBy: { completedAt: 'asc' },
      select: { bookingId: true },
      take: 50,
    });
    return payments.map((payment) => payment.bookingId);
  }
}
