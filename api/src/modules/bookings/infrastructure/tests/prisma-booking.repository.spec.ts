import type { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { BookingStatus } from '../../domain/booking';
import { BookingMapper } from '../persistence/prisma/mappers/booking.mapper';
import { BookingRowsMapper } from '../persistence/prisma/mappers/booking-rows.mapper';
import { PrismaBookingRepository } from '../persistence/prisma/prisma-booking.repository';
import { newBooking } from './new-booking.fixture';

// Nothing paid and nothing being paid.
const UNPAID = {
  none: {
    OR: [
      { status: 'SUCCEEDED' },
      { attempts: { some: { status: { in: ['PENDING', 'PROCESSING', 'REQUIRES_ACTION'] } } } },
    ],
  },
};

describe('PrismaBookingRepository', () => {
  const tx = {
    booking: { createMany: jest.fn(), updateMany: jest.fn() },
    bookingPassenger: { createMany: jest.fn() },
    bookingSlice: { createMany: jest.fn() },
    bookingSegment: { createMany: jest.fn() },
    bookingService: { createMany: jest.fn() },
  };
  const booking = {
    findFirstOrThrow: jest.fn(),
    findUniqueOrThrow: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    updateMany: jest.fn(),
  };
  const bookingReminder = { createMany: jest.fn() };
  const prisma = {
    booking,
    bookingReminder,
    $transaction: (run: (client: typeof tx) => unknown) => run(tx),
  } as unknown as PrismaService;
  const mapper = new BookingMapper();
  const toDomain = jest.spyOn(mapper, 'toDomain').mockReturnValue({ id: 'mapped' } as never);
  const toBookingToConfirm = jest
    .spyOn(mapper, 'toBookingToConfirm')
    .mockReturnValue({ id: 'to-confirm' } as never);
  const repository = new PrismaBookingRepository(prisma, mapper, new BookingRowsMapper());

  beforeEach(() => jest.clearAllMocks());

  describe('findConfirming', () => {
    /**
     * What: the query for bookings whose order outcome is unknown.
     * Objective: never pick a booking in another state, or one just claimed.
     */
    it('asks only for CONFIRMING bookings inside the time window', async () => {
      const updatedAt = new Date('2030-01-01T00:00:00Z');
      const from = new Date('2029-12-31T00:00:00Z');
      const before = new Date('2030-01-02T00:00:00Z');
      booking.findMany.mockResolvedValue([{ updatedAt }]);

      await expect(repository.findConfirming(from, before)).resolves.toEqual([
        { booking: { id: 'to-confirm' }, since: updatedAt },
      ]);
      expect(booking.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: BookingStatus.CONFIRMING, updatedAt: { gte: from, lt: before } },
        }),
      );
      expect(toBookingToConfirm).toHaveBeenCalledTimes(1);
    });
  });

  describe('confirm', () => {
    /**
     * What: the answer when the row was, or was not, still CONFIRMING.
     * Objective: only one caller announces a confirmation.
     */
    it.each([
      [1, true],
      [0, false],
    ])('with %i row written answers %s', async (count, expected) => {
      booking.updateMany.mockResolvedValue({ count });

      await expect(repository.confirm('b1', { id: 'ord_1', reference: 'ABC' })).resolves.toBe(
        expected,
      );
    });
  });

  describe('create', () => {
    it('first gives up an unpaid pending booking of this offer', async () => {
      tx.booking.createMany.mockResolvedValue({ count: 1 });
      booking.findFirstOrThrow.mockResolvedValue({});

      await repository.create('u1', newBooking);

      expect(tx.booking.updateMany).toHaveBeenCalledWith({
        where: {
          userId: 'u1',
          requestedOfferId: 'off_0',
          status: BookingStatus.PENDING,
          // Never one that is paid, or being paid.
          payments: {
            none: {
              OR: [
                { status: 'SUCCEEDED' },
                {
                  attempts: {
                    some: { status: { in: ['PENDING', 'PROCESSING', 'REQUIRES_ACTION'] } },
                  },
                },
              ],
            },
          },
        },
        data: { status: BookingStatus.CANCELLED, cancelledAt: expect.any(Date) as Date },
      });
      expect(tx.booking.updateMany.mock.invocationCallOrder[0]).toBeLessThan(
        tx.booking.createMany.mock.invocationCallOrder[0],
      );
    });

    it('stores the booking and all its children, in one transaction', async () => {
      tx.booking.createMany.mockResolvedValue({ count: 1 });
      booking.findFirstOrThrow.mockResolvedValue({});

      await expect(repository.create('u1', newBooking)).resolves.toEqual({ id: 'mapped' });

      expect(tx.booking.createMany).toHaveBeenCalledWith({
        data: [expect.objectContaining({ userId: 'u1', requestedOfferId: 'off_0' })],
        skipDuplicates: true,
      });
      expect(tx.bookingPassenger.createMany).toHaveBeenCalledTimes(1);
      expect(tx.bookingSlice.createMany).toHaveBeenCalledTimes(1);
      expect(tx.bookingSegment.createMany).toHaveBeenCalledTimes(1);
      expect(tx.bookingService.createMany).toHaveBeenCalledTimes(1);
    });

    it('reads back the booking it has just stored', async () => {
      tx.booking.createMany.mockResolvedValue({ count: 1 });
      booking.findFirstOrThrow.mockResolvedValue({});

      await repository.create('u1', newBooking);

      const [{ where }] = booking.findFirstOrThrow.mock.calls[0] as [{ where: { id: string } }];
      const [{ data }] = tx.booking.createMany.mock.calls[0] as [{ data: Array<{ id: string }> }];
      expect(where).toEqual({ id: data[0].id });
    });

    it('stores nothing more, and returns the existing pending booking, when there already is one', async () => {
      tx.booking.createMany.mockResolvedValue({ count: 0 });
      booking.findFirstOrThrow.mockResolvedValue({});

      await repository.create('u1', newBooking);

      expect(tx.bookingPassenger.createMany).not.toHaveBeenCalled();
      expect(tx.bookingSlice.createMany).not.toHaveBeenCalled();
      expect(tx.bookingSegment.createMany).not.toHaveBeenCalled();
      expect(booking.findFirstOrThrow).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'u1', requestedOfferId: 'off_0', status: BookingStatus.PENDING },
        }),
      );
    });
  });

  it('looks a booking up by id AND owner', async () => {
    booking.findFirst.mockResolvedValue(null);

    await expect(repository.findOne('u2', 'b1')).resolves.toBeNull();
    expect(booking.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'b1', userId: 'u2' } }),
    );
    expect(toDomain).not.toHaveBeenCalled();
  });

  /**
   * What: a cancellation, then one the database refuses.
   * Objective: lock the owner's row first, and cancel only an unpaid PENDING booking.
   */
  it('cancels only an unpaid PENDING booking of the owner, after locking it', async () => {
    tx.booking.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });

    await expect(repository.cancel('u1', 'b1')).resolves.toBe(true);
    await expect(repository.cancel('u2', 'b1')).resolves.toBe(false);
    expect(tx.booking.updateMany).toHaveBeenLastCalledWith({
      where: { id: 'b1', userId: 'u2', status: BookingStatus.PENDING, payments: UNPAID },
      data: { status: BookingStatus.CANCELLED, cancelledAt: expect.any(Date) },
    });
  });

  describe('claimForOrder', () => {
    it('takes a PENDING booking, in one statement, and reads it back', async () => {
      booking.updateMany.mockResolvedValue({ count: 1 });
      booking.findUniqueOrThrow.mockResolvedValue({});

      await expect(repository.claimForOrder('b1')).resolves.toEqual({ id: 'to-confirm' });
      expect(booking.updateMany).toHaveBeenCalledWith({
        where: { id: 'b1', status: BookingStatus.PENDING },
        data: { status: BookingStatus.CONFIRMING },
      });
    });

    it('gives nothing, and reads nothing, when the booking is not PENDING', async () => {
      booking.updateMany.mockResolvedValue({ count: 0 });

      await expect(repository.claimForOrder('b1')).resolves.toBeNull();
      expect(booking.findUniqueOrThrow).not.toHaveBeenCalled();
      expect(toBookingToConfirm).not.toHaveBeenCalled();
    });
  });

  it('confirms only a CONFIRMING booking, and keeps the supplier order', async () => {
    booking.updateMany.mockResolvedValue({ count: 1 });

    await repository.confirm('b1', { id: 'ord_1', reference: 'ABC123' });

    expect(booking.updateMany).toHaveBeenCalledWith({
      where: { id: 'b1', status: BookingStatus.CONFIRMING },
      data: {
        status: BookingStatus.CONFIRMED,
        confirmedAt: expect.any(Date),
        duffelOrderId: 'ord_1',
        bookingReference: 'ABC123',
      },
    });
  });

  it('fails only a CONFIRMING booking', async () => {
    booking.updateMany.mockResolvedValue({ count: 1 });

    await repository.fail('b1');

    expect(booking.updateMany).toHaveBeenCalledWith({
      where: { id: 'b1', status: BookingStatus.CONFIRMING },
      data: { status: BookingStatus.FAILED },
    });
  });

  it('expires the PENDING bookings whose offer is past', async () => {
    booking.updateMany.mockResolvedValue({ count: 4 });
    const now = new Date();

    await expect(repository.expirePending(now)).resolves.toBe(4);
    expect(booking.updateMany).toHaveBeenCalledWith({
      where: { status: BookingStatus.PENDING, expiresAt: { lt: now }, payments: UNPAID },
      data: { status: BookingStatus.EXPIRED },
    });
  });

  describe('dueForReminder', () => {
    const from = new Date('2030-06-01T00:00:00Z');
    const to = new Date('2030-06-01T01:00:00Z');
    const row = {
      id: 'b1',
      bookingReference: 'ABC123',
      passengers: [{ firstName: 'Ada', email: 'ada@example.com' }],
      slices: [
        {
          id: 's1',
          originCode: 'DLA',
          originName: 'Douala',
          destinationCode: 'CDG',
          destinationName: 'Paris CDG',
          departureAt: from,
        },
      ],
    };

    it('claims the due slice and returns what it needs to send a reminder', async () => {
      booking.findMany.mockResolvedValue([row]);

      const due = await repository.dueForReminder('H48', from, to);

      expect(bookingReminder.createMany).toHaveBeenCalledWith({
        data: [{ sliceId: 's1', stage: 'H48' }],
        skipDuplicates: true,
      });
      expect(due).toEqual([
        {
          reference: 'ABC123',
          email: 'ada@example.com',
          travellerName: 'Ada',
          origin: 'DLA',
          originName: 'Douala',
          destination: 'CDG',
          destinationName: 'Paris CDG',
          departureAt: from,
        },
      ]);
    });

    it('claims every due slice, across every booking, in one statement', async () => {
      const other = {
        ...row,
        bookingReference: 'XYZ999',
        slices: [{ ...row.slices[0], id: 's2' }],
      };
      booking.findMany.mockResolvedValue([row, other]);

      await repository.dueForReminder('H48', from, to);

      expect(bookingReminder.createMany).toHaveBeenCalledTimes(1);
      expect(bookingReminder.createMany).toHaveBeenCalledWith({
        data: [
          { sliceId: 's1', stage: 'H48' },
          { sliceId: 's2', stage: 'H48' },
        ],
        skipDuplicates: true,
      });
    });

    it('does not write anything when nothing is due', async () => {
      booking.findMany.mockResolvedValue([]);

      await expect(repository.dueForReminder('H48', from, to)).resolves.toEqual([]);
      expect(bookingReminder.createMany).not.toHaveBeenCalled();
    });
  });
});
