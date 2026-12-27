import { ENV } from '@/config/env';
import { Prisma } from '@prisma/client';
import type { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type { GatewayEvent } from '../../domain/payment-gateway';
import { PrismaPaymentSettlementRepository } from '../persistence/prisma/prisma-payment-settlement.repository';

const attempt = {
  id: 'a1',
  paymentId: 'p1',
  bookingId: 'b1',
  amount: { amount: '72156', currency: 'XAF' },
};

const event = (outcome: GatewayEvent['outcome']): GatewayEvent => ({
  id: 'evt_1',
  type: 'payment.complete',
  outcome,
  references: ['att_1'],
  amount: '72156',
  currency: 'XAF',
  occurredAt: new Date(0),
  payload: { type: 'payment.complete' },
});

describe('PrismaPaymentSettlementRepository', () => {
  const tx = {
    paymentEvent: { createMany: jest.fn() },
    paymentAttempt: { updateMany: jest.fn() },
    payment: { updateMany: jest.fn() },
  };
  const prisma = {
    paymentAttempt: { findFirst: jest.fn(), findMany: jest.fn() },
    payment: { findMany: jest.fn() },
    $transaction: (run: (client: typeof tx) => unknown) => run(tx),
  };
  const repository = new PrismaPaymentSettlementRepository(prisma as unknown as PrismaService);

  beforeEach(() => {
    jest.resetAllMocks();
    tx.paymentEvent.createMany.mockResolvedValue({ count: 1 });
    tx.payment.updateMany.mockResolvedValue({ count: 1 });
  });

  describe('findAttempt', () => {
    it('finds the attempt by its reference, with what is owed in the currency own decimals', async () => {
      prisma.paymentAttempt.findFirst.mockResolvedValue({
        id: 'a1',
        paymentId: 'p1',
        amount: new Prisma.Decimal('72156'),
        currency: 'XAF',
        payment: { bookingId: 'b1' },
      });

      await expect(repository.findAttempt(['trx.1', 'att_1'])).resolves.toEqual(attempt);
      expect(prisma.paymentAttempt.findFirst).toHaveBeenCalledWith({
        where: {
          OR: [
            { attemptReference: { in: ['trx.1', 'att_1'] } },
            { providerTransactionId: { in: ['trx.1', 'att_1'] } },
          ],
        },
        include: { payment: true },
      });
    });

    it('gives null for an unknown reference', async () => {
      prisma.paymentAttempt.findFirst.mockResolvedValue(null);

      await expect(repository.findAttempt(['nope'])).resolves.toBeNull();
    });
  });

  describe('apply', () => {
    it('records the event, then settles the attempt and the payment on a success', async () => {
      tx.paymentAttempt.updateMany.mockResolvedValue({ count: 1 });

      await expect(repository.apply(event('succeeded'), attempt)).resolves.toBe('succeeded');

      expect(tx.paymentEvent.createMany).toHaveBeenCalledWith({
        data: [
          expect.objectContaining({
            paymentId: 'p1',
            attemptId: 'a1',
            providerEventId: 'evt_1',
            type: 'payment.complete',
          }),
        ],
        skipDuplicates: true,
      });
      expect(tx.paymentAttempt.updateMany).toHaveBeenCalledWith({
        where: { id: 'a1', status: { not: 'SUCCEEDED' } },
        data: { status: 'SUCCEEDED', completedAt: expect.any(Date) },
      });
      expect(tx.payment.updateMany).toHaveBeenCalledWith({
        where: { id: 'p1', status: { not: 'SUCCEEDED' } },
        data: { status: 'SUCCEEDED', amountPaid: '72156', completedAt: expect.any(Date) },
      });
    });

    /**
     * What: a second attempt succeeds on a payment another attempt already settled.
     * Objective: money taken twice is never read as an ordinary success.
     */
    it('says a booking is paid twice when the payment was already settled', async () => {
      tx.paymentAttempt.updateMany.mockResolvedValue({ count: 1 });
      tx.payment.updateMany.mockResolvedValue({ count: 0 });

      await expect(repository.apply(event('succeeded'), attempt)).resolves.toBe('paid_twice');
    });

    it('does nothing more for an event that was already recorded', async () => {
      tx.paymentEvent.createMany.mockResolvedValue({ count: 0 });

      await expect(repository.apply(event('succeeded'), attempt)).resolves.toBe('duplicate');
      expect(tx.paymentAttempt.updateMany).not.toHaveBeenCalled();
      expect(tx.payment.updateMany).not.toHaveBeenCalled();
    });

    it('settles nothing twice: a second success for a payment that is settled changes nothing', async () => {
      tx.paymentAttempt.updateMany.mockResolvedValue({ count: 0 });

      await expect(repository.apply(event('succeeded'), attempt)).resolves.toBe('ignored');
      expect(tx.payment.updateMany).not.toHaveBeenCalled();
    });

    it('ends the attempt on a failure only if it is still under way', async () => {
      await expect(repository.apply(event('failed'), attempt)).resolves.toBe('failed');

      expect(tx.paymentAttempt.updateMany).toHaveBeenCalledWith({
        where: { id: 'a1', status: { in: ['PENDING', 'PROCESSING', 'REQUIRES_ACTION'] } },
        data: { status: 'FAILED', failureCode: 'payment.complete', completedAt: expect.any(Date) },
      });
      expect(tx.payment.updateMany).not.toHaveBeenCalled();
    });

    it('only records an event that is not worth acting on', async () => {
      await expect(repository.apply(event('ignored'), attempt)).resolves.toBe('ignored');

      expect(tx.paymentAttempt.updateMany).not.toHaveBeenCalled();
      expect(tx.payment.updateMany).not.toHaveBeenCalled();
    });
  });

  it('finds the provider reference of the attempt under way for a booking', async () => {
    prisma.paymentAttempt.findFirst.mockResolvedValue({ providerTransactionId: 'trx.1' });

    await expect(repository.findLiveProviderReference('b1')).resolves.toBe('trx.1');

    expect(prisma.paymentAttempt.findFirst).toHaveBeenCalledWith({
      where: {
        status: { in: ['PENDING', 'PROCESSING', 'REQUIRES_ACTION'] },
        provider: ENV.PAYMENT_PROVIDER,
        providerTransactionId: { not: null },
        payment: { bookingId: 'b1' },
      },
      select: { providerTransactionId: true },
    });
  });

  it('gives null when no attempt is under way for the booking', async () => {
    prisma.paymentAttempt.findFirst.mockResolvedValue(null);

    await expect(repository.findLiveProviderReference('b1')).resolves.toBeNull();
  });

  it("lists the provider's reference of the attempts under way that were started before a time, oldest first, up to a limit", async () => {
    prisma.paymentAttempt.findMany.mockResolvedValue([
      { providerTransactionId: 'trx.1' },
      { providerTransactionId: null },
      { providerTransactionId: 'trx.2' },
    ]);
    const before = new Date();

    await expect(repository.findStaleProviderReferences(before, 25)).resolves.toEqual([
      'trx.1',
      'trx.2',
    ]);

    expect(prisma.paymentAttempt.findMany).toHaveBeenCalledWith({
      where: {
        status: { in: ['PENDING', 'PROCESSING', 'REQUIRES_ACTION'] },
        provider: ENV.PAYMENT_PROVIDER,
        providerTransactionId: { not: null },
        createdAt: { lt: before },
      },
      orderBy: { createdAt: 'asc' },
      select: { providerTransactionId: true },
      take: 25,
    });
  });

  it('lists, oldest first, the bookings that are paid and still pending, for payments settled before a time', async () => {
    prisma.payment.findMany.mockResolvedValue([{ bookingId: 'b1' }, { bookingId: 'b2' }]);
    const before = new Date();

    await expect(repository.findPaidBookingIds(before)).resolves.toEqual(['b1', 'b2']);

    expect(prisma.payment.findMany).toHaveBeenCalledWith({
      where: { status: 'SUCCEEDED', completedAt: { lt: before }, booking: { status: 'PENDING' } },
      orderBy: { completedAt: 'asc' },
      select: { bookingId: true },
      take: 50,
    });
  });
});
