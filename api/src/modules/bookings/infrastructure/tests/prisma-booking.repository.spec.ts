import type { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { BookingMapper } from '../persistence/prisma/mappers/booking.mapper';
import { BookingRowsMapper } from '../persistence/prisma/mappers/booking-rows.mapper';
import { PrismaBookingRepository } from '../persistence/prisma/prisma-booking.repository';
import { newBooking } from './new-booking.fixture';

describe('PrismaBookingRepository', () => {
  const tx = {
    booking: { createMany: jest.fn() },
    bookingPassenger: { createMany: jest.fn() },
    bookingSlice: { createMany: jest.fn() },
    bookingSegment: { createMany: jest.fn() },
  };
  const booking = {
    findFirstOrThrow: jest.fn(),
    findUniqueOrThrow: jest.fn(),
    findFirst: jest.fn(),
    updateMany: jest.fn(),
  };
  const prisma = {
    booking,
    $transaction: (run: (client: typeof tx) => unknown) => run(tx),
  } as unknown as PrismaService;
  const mapper = new BookingMapper();
  const toDomain = jest.spyOn(mapper, 'toDomain').mockReturnValue({ id: 'mapped' } as never);
  const toBookingToConfirm = jest
    .spyOn(mapper, 'toBookingToConfirm')
    .mockReturnValue({ id: 'to-confirm' } as never);
  const repository = new PrismaBookingRepository(prisma, mapper, new BookingRowsMapper());

  beforeEach(() => jest.clearAllMocks());

  describe('create', () => {
    it('stores the booking and all its children, in one transaction', async () => {
      tx.booking.createMany.mockResolvedValue({ count: 1 });
      booking.findFirstOrThrow.mockResolvedValue({});

      await expect(repository.create('u1', newBooking)).resolves.toEqual({ id: 'mapped' });

      expect(tx.booking.createMany).toHaveBeenCalledWith({
        data: [expect.objectContaining({ userId: 'u1', duffelOfferId: 'off_1' })],
        skipDuplicates: true,
      });
      expect(tx.bookingPassenger.createMany).toHaveBeenCalledTimes(1);
      expect(tx.bookingSlice.createMany).toHaveBeenCalledTimes(1);
      expect(tx.bookingSegment.createMany).toHaveBeenCalledTimes(1);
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
          where: { userId: 'u1', duffelOfferId: 'off_1', status: 'PENDING' },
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

  it('cancels only a PENDING booking of the owner, in one statement', async () => {
    booking.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });

    await expect(repository.cancel('u1', 'b1')).resolves.toBe(true);
    await expect(repository.cancel('u2', 'b1')).resolves.toBe(false);
    expect(booking.updateMany).toHaveBeenLastCalledWith({
      where: { id: 'b1', userId: 'u2', status: 'PENDING' },
      data: { status: 'CANCELLED', cancelledAt: expect.any(Date) },
    });
  });

  describe('claimForOrder', () => {
    it('takes a PENDING booking, in one statement, and reads it back', async () => {
      booking.updateMany.mockResolvedValue({ count: 1 });
      booking.findUniqueOrThrow.mockResolvedValue({});

      await expect(repository.claimForOrder('b1')).resolves.toEqual({ id: 'to-confirm' });
      expect(booking.updateMany).toHaveBeenCalledWith({
        where: { id: 'b1', status: 'PENDING' },
        data: { status: 'CONFIRMING' },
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
      where: { id: 'b1', status: 'CONFIRMING' },
      data: {
        status: 'CONFIRMED',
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
      where: { id: 'b1', status: 'CONFIRMING' },
      data: { status: 'FAILED' },
    });
  });

  it('expires the PENDING bookings whose offer is past', async () => {
    booking.updateMany.mockResolvedValue({ count: 4 });
    const now = new Date();

    await expect(repository.expirePending(now)).resolves.toBe(4);
    expect(booking.updateMany).toHaveBeenCalledWith({
      where: { status: 'PENDING', expiresAt: { lt: now } },
      data: { status: 'EXPIRED' },
    });
  });
});
