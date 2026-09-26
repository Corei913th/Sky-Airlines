import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type { FlightOrder } from '../../../../flights/domain/flight-order';
import type { Booking, BookingToConfirm, NewBooking } from '../../../domain/booking';
import { BookingRepository } from '../../../domain/booking.repository';
import { BookingMapper } from './mappers/booking.mapper';
import { BookingRowsMapper } from './mappers/booking-rows.mapper';

const INCLUDE = { passengers: true, slices: { include: { segments: true } } } as const;

@Injectable()
export class PrismaBookingRepository implements BookingRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bookingMapper: BookingMapper,
    private readonly bookingRowsMapper: BookingRowsMapper,
  ) {}

  async create(userId: string, data: NewBooking): Promise<Booking> {
    const rows = this.bookingRowsMapper.toRows(userId, data);

    const created = await this.prisma.$transaction(async (tx) => {
      // ON CONFLICT DO NOTHING on the partial unique index (one PENDING booking per user and offer):
      // a second request, even a simultaneous one, stores nothing and gets the existing booking below.
      const { count } = await tx.booking.createMany({ data: [rows.booking], skipDuplicates: true });
      if (count === 0) return false;

      await tx.bookingPassenger.createMany({ data: rows.passengers });
      await tx.bookingSlice.createMany({ data: rows.slices });
      await tx.bookingSegment.createMany({ data: rows.segments });
      return true;
    });

    const row = await this.prisma.booking.findFirstOrThrow({
      where: created
        ? { id: rows.booking.id }
        : { userId, duffelOfferId: data.offerId, status: 'PENDING' },
      include: INCLUDE,
    });
    return this.bookingMapper.toDomain(row);
  }

  async findOne(userId: string, id: string): Promise<Booking | null> {
    const row = await this.prisma.booking.findFirst({ where: { id, userId }, include: INCLUDE });
    return row ? this.bookingMapper.toDomain(row) : null;
  }

  // One statement checks the owner and the status and writes: no read-then-write window.
  async cancel(userId: string, id: string): Promise<boolean> {
    const { count } = await this.prisma.booking.updateMany({
      where: { id, userId, status: 'PENDING' },
      data: { status: 'CANCELLED', cancelledAt: new Date() },
    });
    return count > 0;
  }

  // One statement checks the status and writes: of two simultaneous callers, only one gets the booking.
  async claimForOrder(id: string): Promise<BookingToConfirm | null> {
    const { count } = await this.prisma.booking.updateMany({
      where: { id, status: 'PENDING' },
      data: { status: 'CONFIRMING' },
    });
    if (count === 0) return null;

    const row = await this.prisma.booking.findUniqueOrThrow({ where: { id }, include: INCLUDE });
    return this.bookingMapper.toBookingToConfirm(row);
  }

  async confirm(id: string, order: FlightOrder): Promise<void> {
    await this.prisma.booking.updateMany({
      where: { id, status: 'CONFIRMING' },
      data: {
        status: 'CONFIRMED',
        confirmedAt: new Date(),
        duffelOrderId: order.id,
        bookingReference: order.reference,
      },
    });
  }

  async fail(id: string): Promise<void> {
    await this.prisma.booking.updateMany({
      where: { id, status: 'CONFIRMING' },
      data: { status: 'FAILED' },
    });
  }

  async expirePending(now: Date): Promise<number> {
    const { count } = await this.prisma.booking.updateMany({
      where: { status: 'PENDING', expiresAt: { lt: now } },
      data: { status: 'EXPIRED' },
    });
    return count;
  }
}
