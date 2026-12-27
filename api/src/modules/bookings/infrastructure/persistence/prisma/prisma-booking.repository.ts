import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type { FlightOrder } from '../../../../flights/domain/flight-order';
import type { DueReminder, ReminderStage } from '../../../domain/booking-reminder';
import type {
  Booking,
  BookingToConfirm,
  ConfirmingBooking,
  NewBooking,
} from '../../../domain/booking';
import { BookingStatus } from '../../../domain/booking';
import { BookingRepository } from '../../../domain/booking.repository';
import { BookingMapper } from './mappers/booking.mapper';
import { BookingRowsMapper } from './mappers/booking-rows.mapper';

const INCLUDE = {
  passengers: true,
  services: true,
  slices: { include: { segments: true } },
  payments: { select: { status: true, attempts: { select: { status: true } } } },
} as const;

// Nothing paid and nothing being paid: only such a booking may be replaced, cancelled or expired.
const UNPAID = {
  payments: {
    none: {
      OR: [
        { status: 'SUCCEEDED' as const },
        { attempts: { some: { status: { in: ['PENDING', 'PROCESSING', 'REQUIRES_ACTION'] } } } },
      ] satisfies Prisma.PaymentWhereInput[],
    },
  },
};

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
      // What is sent now wins: travellers, contact, seats or price may differ from the unpaid booking.
      await tx.booking.updateMany({
        where: {
          userId,
          requestedOfferId: data.requestedOfferId,
          status: BookingStatus.PENDING,
          ...UNPAID,
        },
        data: { status: BookingStatus.CANCELLED, cancelledAt: new Date() },
      });

      // ON CONFLICT DO NOTHING on the partial unique index (one PENDING booking per user and chosen offer):
      // a second request, even a simultaneous one, stores nothing and gets the existing booking below.
      const { count } = await tx.booking.createMany({ data: [rows.booking], skipDuplicates: true });
      if (count === 0) return false;

      await tx.bookingPassenger.createMany({ data: rows.passengers });
      await tx.bookingSlice.createMany({ data: rows.slices });
      await tx.bookingSegment.createMany({ data: rows.segments });
      await tx.bookingService.createMany({ data: rows.services });
      return true;
    });

    const row = await this.prisma.booking.findFirstOrThrow({
      where: created
        ? { id: rows.booking.id }
        : { userId, requestedOfferId: data.requestedOfferId, status: BookingStatus.PENDING },
      include: INCLUDE,
    });
    return this.bookingMapper.toDomain(row);
  }

  async findOne(userId: string, id: string): Promise<Booking | null> {
    const row = await this.prisma.booking.findFirst({ where: { id, userId }, include: INCLUDE });
    return row ? this.bookingMapper.toDomain(row) : null;
  }

  async findAllByUser(userId: string, limit: number): Promise<Booking[]> {
    const rows = await this.prisma.booking.findMany({
      where: { userId },
      include: INCLUDE,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    return rows.map((row) => this.bookingMapper.toDomain(row));
  }

  // The row is locked first, so that the payments read next include one that was being started.
  async cancel(userId: string, id: string): Promise<boolean> {
    const own = { id, userId, status: BookingStatus.PENDING };
    return this.prisma.$transaction(async (tx) => {
      await tx.booking.updateMany({ where: own, data: { status: BookingStatus.PENDING } });
      const { count } = await tx.booking.updateMany({
        where: { ...own, ...UNPAID },
        data: { status: BookingStatus.CANCELLED, cancelledAt: new Date() },
      });
      return count > 0;
    });
  }

  // One statement checks the status and writes: of two simultaneous callers, only one gets the booking.
  async claimForOrder(id: string): Promise<BookingToConfirm | null> {
    const { count } = await this.prisma.booking.updateMany({
      where: { id, status: BookingStatus.PENDING },
      data: { status: BookingStatus.CONFIRMING },
    });
    if (count === 0) return null;

    const row = await this.prisma.booking.findUniqueOrThrow({ where: { id }, include: INCLUDE });
    return this.bookingMapper.toBookingToConfirm(row);
  }

  // Nothing else writes to a CONFIRMING booking: its last update is the claim.
  async findConfirming(from: Date, before: Date): Promise<ConfirmingBooking[]> {
    const rows = await this.prisma.booking.findMany({
      where: { status: BookingStatus.CONFIRMING, updatedAt: { gte: from, lt: before } },
      include: INCLUDE,
    });
    return rows.map((row) => ({
      booking: this.bookingMapper.toBookingToConfirm(row),
      since: row.updatedAt,
    }));
  }

  async confirm(id: string, order: Pick<FlightOrder, 'id' | 'reference'>): Promise<boolean> {
    const { count } = await this.prisma.booking.updateMany({
      where: { id, status: BookingStatus.CONFIRMING },
      data: {
        status: BookingStatus.CONFIRMED,
        confirmedAt: new Date(),
        duffelOrderId: order.id,
        bookingReference: order.reference,
      },
    });
    return count > 0;
  }

  async fail(id: string): Promise<void> {
    await this.prisma.booking.updateMany({
      where: { id, status: BookingStatus.CONFIRMING },
      data: { status: BookingStatus.FAILED },
    });
  }

  async expirePending(now: Date): Promise<number> {
    const { count } = await this.prisma.booking.updateMany({
      where: { status: BookingStatus.PENDING, expiresAt: { lt: now }, ...UNPAID },
      data: { status: BookingStatus.EXPIRED },
    });
    return count;
  }

  async dueForReminder(stage: ReminderStage, from: Date, to: Date): Promise<DueReminder[]> {
    const bookings = await this.prisma.booking.findMany({
      where: {
        status: BookingStatus.CONFIRMED,
        slices: { some: { departureAt: { gte: from, lt: to }, reminders: { none: { stage } } } },
      },
      select: {
        bookingReference: true,
        passengers: { take: 1, select: { firstName: true, email: true } },
        slices: {
          where: { departureAt: { gte: from, lt: to }, reminders: { none: { stage } } },
          select: {
            id: true,
            originCode: true,
            originName: true,
            destinationCode: true,
            destinationName: true,
            departureAt: true,
          },
        },
      },
    });

    const due = bookings.flatMap((booking) =>
      booking.slices.map((slice) => this.toDueReminder(booking, slice)),
    );
    if (due.length === 0) return [];

    // One statement claims every slice at once: only the cron tick calls this, never a concurrent HTTP request,
    // so there is no other writer to race — unlike `claimForOrder`/`cancel`, a per-row check would guard nothing.
    await this.prisma.bookingReminder.createMany({
      data: bookings.flatMap((booking) =>
        booking.slices.map((slice) => ({ sliceId: slice.id, stage })),
      ),
      skipDuplicates: true,
    });
    return due;
  }

  private toDueReminder(booking: ReminderBooking, slice: ReminderSlice): DueReminder {
    return {
      reference: booking.bookingReference ?? '',
      email: booking.passengers[0]?.email ?? '',
      travellerName: booking.passengers[0]?.firstName ?? '',
      origin: slice.originCode,
      originName: slice.originName,
      destination: slice.destinationCode,
      destinationName: slice.destinationName,
      departureAt: slice.departureAt,
    };
  }
}

interface ReminderBooking {
  bookingReference: string | null;
  passengers: Array<{ firstName: string; email: string | null }>;
}

interface ReminderSlice {
  id: string;
  originCode: string;
  originName: string;
  destinationCode: string;
  destinationName: string;
  departureAt: Date;
}
