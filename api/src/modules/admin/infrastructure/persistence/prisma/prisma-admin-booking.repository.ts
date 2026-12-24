import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type {
  AdminBookingDetail,
  AdminBookingRow,
  AdminBookingsQuery,
  AdminPage,
} from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { BookingMapper } from '../../../../bookings/infrastructure/persistence/prisma/mappers/booking.mapper';
import { AdminBookingRepository } from '../../../domain/repositories/admin-booking.repository';
import { toBookingDetail } from './mappers/admin-booking-detail.mapper';
import { toCustomer } from './mappers/admin-customer.mapper';
import { BOOKING_DETAIL_INCLUDE, BOOKING_INCLUDE } from './queries/booking-include';

const ORDER_BY = {
  'createdAt.desc': { createdAt: 'desc' },
  'createdAt.asc': { createdAt: 'asc' },
  'total.desc': { customerTotalAmount: 'desc' },
  'total.asc': { customerTotalAmount: 'asc' },
} satisfies Record<AdminBookingsQuery['sort'], Prisma.BookingOrderByWithRelationInput>;

type ListRow = Prisma.BookingGetPayload<{ include: typeof BOOKING_INCLUDE }>;

@Injectable()
export class PrismaAdminBookingRepository implements AdminBookingRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bookingMapper: BookingMapper,
  ) {}

  async list({
    page,
    perPage,
    sort,
    q,
    status,
  }: AdminBookingsQuery): Promise<AdminPage<AdminBookingRow>> {
    const match = { contains: q, mode: 'insensitive' as const };
    const where: Prisma.BookingWhereInput = {
      status,
      ...(q && { OR: [{ bookingReference: match }, { user: { email: match } }] }),
    };
    const [rows, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        include: BOOKING_INCLUDE,
        orderBy: ORDER_BY[sort],
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      this.prisma.booking.count({ where }),
    ]);
    return { items: rows.map((row) => this.toRow(row)), total, pageSize: perPage };
  }

  async findById(id: string): Promise<AdminBookingDetail | null> {
    const row = await this.prisma.booking.findUnique({
      where: { id },
      include: BOOKING_DETAIL_INCLUDE,
    });
    return row ? toBookingDetail(row, this.bookingMapper.toDomain(row)) : null;
  }

  private toRow(row: ListRow): AdminBookingRow {
    const { id, reference, status, payment, total, slices } = this.bookingMapper.toDomain(row);
    return {
      id,
      reference,
      status,
      payment,
      total,
      customer: toCustomer(row.user),
      route: slices.map((slice) => `${slice.origin} → ${slice.destination}`).join(', '),
      departingAt: slices[0]?.departingAt ?? null,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
