import { Injectable } from '@nestjs/common';
import type {
  BookingSegment,
  BookingSlice,
  Payment,
  PaymentAttempt,
  PaymentEvent,
} from '@prisma/client';
import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { BookingMapper } from '../../../../bookings/infrastructure/persistence/prisma/mappers/booking.mapper';
import { CUSTOMER_COLUMNS } from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';
import { BookingDetailReader } from '../../application/queries/booking-detail.reader';
import { type AdminBookingRecord, toBookingDetail } from '../mappers/admin-booking-detail.mapper';

@Injectable()
export class PrismaBookingDetailReader implements BookingDetailReader {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bookingMapper: BookingMapper,
  ) {}

  async read(id: string): Promise<AdminBookingDetail | null> {
    const row = await this.load(id);
    return row ? toBookingDetail(row, this.bookingMapper.toDomain(row)) : null;
  }

  // One plain query per table: the columns keep their types, and no join multiplies the rows.
  // Slices get their segments, payments their attempts and events, in memory.
  private async load(id: string): Promise<AdminBookingRecord | null> {
    const db = this.prisma;
    const [booking] = await db.$queryRaw<AdminBookingRecord[]>`
      SELECT b.*, ${CUSTOMER_COLUMNS}
      FROM "Booking" b JOIN "User" u ON u.id = b."userId"
      WHERE b.id = ${id}`;
    if (!booking) return null;

    const [passengers, services, slices, segments, payments, attempts, events, notes] =
      await Promise.all([
        db.$queryRaw<AdminBookingRecord['passengers']>`
          SELECT * FROM "BookingPassenger" WHERE "bookingId" = ${id}`,
        db.$queryRaw<AdminBookingRecord['services']>`
          SELECT * FROM "BookingService" WHERE "bookingId" = ${id}`,
        db.$queryRaw<BookingSlice[]>`
          SELECT * FROM "BookingSlice" WHERE "bookingId" = ${id}`,
        db.$queryRaw<BookingSegment[]>`
          SELECT g.* FROM "BookingSegment" g JOIN "BookingSlice" s ON s.id = g."sliceId"
          WHERE s."bookingId" = ${id}`,
        db.$queryRaw<Payment[]>`SELECT * FROM "Payment" WHERE "bookingId" = ${id}`,
        db.$queryRaw<PaymentAttempt[]>`
          SELECT a.* FROM "PaymentAttempt" a JOIN "Payment" p ON p.id = a."paymentId"
          WHERE p."bookingId" = ${id} ORDER BY a."createdAt"`,
        db.$queryRaw<PaymentEvent[]>`
          SELECT e."paymentId", e.type, e."occurredAt"
          FROM "PaymentEvent" e JOIN "Payment" p ON p.id = e."paymentId"
          WHERE p."bookingId" = ${id} ORDER BY e."occurredAt"`,
        db.$queryRaw<AdminBookingRecord['notes']>`
          SELECT n.*, u.email AS "authorEmail"
          FROM "BookingNote" n JOIN "User" u ON u.id = n."authorId"
          WHERE n."bookingId" = ${id} ORDER BY n."createdAt"`,
      ]);

    return {
      ...booking,
      passengers,
      services,
      slices: slices.map((slice) => ({
        ...slice,
        segments: segments.filter((segment) => segment.sliceId === slice.id),
      })),
      payments: payments.map((payment) => ({
        ...payment,
        attempts: attempts.filter((attempt) => attempt.paymentId === payment.id),
        events: events.filter((event) => event.paymentId === payment.id),
      })),
      notes,
    };
  }
}
