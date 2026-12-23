import type { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { PrismaPaymentRepository } from '../persistence/prisma/prisma-payment.repository';

const amount = { amount: '72156', currency: 'XAF' };

describe('PrismaPaymentRepository', () => {
  const tx = {
    booking: { updateMany: jest.fn() },
    payment: { createMany: jest.fn(), findUniqueOrThrow: jest.fn() },
    paymentAttempt: { createMany: jest.fn(), findFirstOrThrow: jest.fn() },
  };
  const paymentAttempt = { update: jest.fn(), updateMany: jest.fn() };
  const prisma = {
    paymentAttempt,
    $transaction: (run: (client: typeof tx) => unknown) => run(tx),
  } as unknown as PrismaService;
  const repository = new PrismaPaymentRepository(prisma);

  beforeEach(() => {
    jest.resetAllMocks();
    tx.payment.findUniqueOrThrow.mockResolvedValue({ id: 'p1', status: 'PENDING' });
    tx.booking.updateMany.mockResolvedValue({ count: 1 });
  });

  describe('startAttempt', () => {
    /**
     * What: the booking was cancelled or expired between the check and the write.
     * Objective: never start taking money for a booking that is closed.
     */
    it('writes nothing for a booking that is no longer PENDING', async () => {
      tx.booking.updateMany.mockResolvedValue({ count: 0 });

      await expect(repository.startAttempt('b1', amount, 'CARD')).resolves.toBeNull();
      expect(tx.payment.createMany).not.toHaveBeenCalled();
      expect(tx.paymentAttempt.createMany).not.toHaveBeenCalled();
    });

    it('creates the payment of the booking if it has none, then an attempt with a new reference', async () => {
      tx.paymentAttempt.createMany.mockResolvedValue({ count: 1 });
      tx.paymentAttempt.findFirstOrThrow.mockResolvedValue({
        id: 'a1',
        attemptReference: 'ref',
        metadata: null,
      });

      const started = await repository.startAttempt('b1', amount, 'CARD');

      expect(tx.payment.createMany).toHaveBeenCalledWith({
        data: [
          expect.objectContaining({ bookingId: 'b1', paymentReference: 'pay_b1', currency: 'XAF' }),
        ],
        skipDuplicates: true,
      });
      const [{ data }] = tx.paymentAttempt.createMany.mock.calls[0] as [
        { data: Array<{ attemptReference: string; idempotencyKey: string }> },
      ];
      expect(data[0].attemptReference).toBe(data[0].idempotencyKey);
      expect(tx.paymentAttempt.findFirstOrThrow).toHaveBeenCalledWith({
        where: { attemptReference: data[0].attemptReference },
      });
      expect(started).toEqual({
        id: 'a1',
        reference: 'ref',
        method: 'CARD',
        authorizationUrl: null,
        created: true,
      });
    });

    it('starts nothing, and returns the attempt under way with its page, when there already is one', async () => {
      tx.paymentAttempt.createMany.mockResolvedValue({ count: 0 });
      tx.paymentAttempt.findFirstOrThrow.mockResolvedValue({
        id: 'a0',
        attemptReference: 'old',
        metadata: { authorizationUrl: 'https://pay/0' },
      });

      const started = await repository.startAttempt('b1', amount, 'CARD');

      expect(tx.paymentAttempt.findFirstOrThrow).toHaveBeenCalledWith({
        where: { paymentId: 'p1', status: { in: ['PENDING', 'PROCESSING', 'REQUIRES_ACTION'] } },
      });
      expect(started).toEqual({
        id: 'a0',
        reference: 'old',
        method: 'CARD',
        authorizationUrl: 'https://pay/0',
        created: false,
      });
    });

    it('stores how the payer pays on the attempt, and tells the method of the attempt it returns, which may be another one', async () => {
      tx.paymentAttempt.createMany.mockResolvedValue({ count: 0 });
      tx.paymentAttempt.findFirstOrThrow.mockResolvedValue({
        id: 'a0',
        attemptReference: 'old',
        method: 'MOBILE_MONEY',
        metadata: null,
      });

      await expect(repository.startAttempt('b1', amount, 'CARD')).resolves.toMatchObject({
        method: 'MOBILE_MONEY',
        created: false,
      });
      expect(tx.paymentAttempt.createMany).toHaveBeenCalledWith({
        data: [expect.objectContaining({ method: 'CARD' })],
        skipDuplicates: true,
      });
    });

    it('gives no page for an attempt whose metadata is not what we wrote', async () => {
      tx.paymentAttempt.createMany.mockResolvedValue({ count: 0 });
      tx.paymentAttempt.findFirstOrThrow.mockResolvedValue({
        id: 'a0',
        attemptReference: 'old',
        metadata: { authorizationUrl: 42 },
      });

      await expect(repository.startAttempt('b1', amount, 'CARD')).resolves.toMatchObject({
        authorizationUrl: null,
      });
    });

    it('gives null, and starts no attempt, when the payment is already settled', async () => {
      tx.payment.findUniqueOrThrow.mockResolvedValue({ id: 'p1', status: 'SUCCEEDED' });

      await expect(repository.startAttempt('b1', amount, 'CARD')).resolves.toBeNull();
      expect(tx.paymentAttempt.createMany).not.toHaveBeenCalled();
    });
  });

  it('keeps the gateway payment on the attempt', async () => {
    await repository.recordInitialization('a1', {
      providerReference: 'trx.1',
      authorizationUrl: 'https://pay/1',
    });

    expect(paymentAttempt.update).toHaveBeenCalledWith({
      where: { id: 'a1' },
      data: { providerTransactionId: 'trx.1', metadata: { authorizationUrl: 'https://pay/1' } },
    });
  });

  it('fails only an attempt that is still under way', async () => {
    await repository.failAttempt('a1', 'nope');

    expect(paymentAttempt.updateMany).toHaveBeenCalledWith({
      where: { id: 'a1', status: { in: ['PENDING', 'PROCESSING', 'REQUIRES_ACTION'] } },
      data: { status: 'FAILED', failureMessage: 'nope', completedAt: expect.any(Date) },
    });
  });
});
