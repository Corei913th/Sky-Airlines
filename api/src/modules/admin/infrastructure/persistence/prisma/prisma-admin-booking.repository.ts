import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type {
  AdminBookingDetail,
  AdminBookingRow,
  AdminBookingsQuery,
  AdminPage,
  TodoCase,
} from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { BookingMapper } from '../../../../bookings/infrastructure/persistence/prisma/mappers/booking.mapper';
import { AdminBookingRepository } from '../../../domain/admin-booking.repository';
import { CUSTOMER, toCustomer } from './admin-customer';

const ORDER_BY = {
  'createdAt.desc': { createdAt: 'desc' },
  'createdAt.asc': { createdAt: 'asc' },
  'total.desc': { customerTotalAmount: 'desc' },
  'total.asc': { customerTotalAmount: 'asc' },
} satisfies Record<AdminBookingsQuery['sort'], Prisma.BookingOrderByWithRelationInput>;
const INCLUDE = {
  user: CUSTOMER,
  passengers: true,
  services: true,
  slices: { include: { segments: true } },
  payments: { include: { attempts: { orderBy: { createdAt: 'asc' } } } },
  notes: { include: { author: CUSTOMER }, orderBy: { createdAt: 'asc' } },
} satisfies Prisma.BookingInclude;

type Row = Prisma.BookingGetPayload<{ include: typeof INCLUDE }>;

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
        include: INCLUDE,
        orderBy: ORDER_BY[sort],
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      this.prisma.booking.count({ where }),
    ]);
    return { items: rows.map((row) => this.toRow(row)), total, pageSize: perPage };
  }

  async findById(id: string): Promise<AdminBookingDetail | null> {
    const row = await this.prisma.booking.findUnique({ where: { id }, include: INCLUDE });
    return row ? this.toDetail(row) : null;
  }

  private toRow(row: Row): AdminBookingRow {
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

  private toDetail(row: Row): AdminBookingDetail {
    const booking = this.bookingMapper.toDomain(row);
    const supplier = row.supplierCurrency ?? row.currency;
    return {
      ...booking,
      expiresAt: booking.expiresAt?.toISOString() ?? null,
      createdAt: booking.createdAt.toISOString(),
      cancelledAt: booking.cancelledAt?.toISOString() ?? null,
      customer: toCustomer(row.user),
      supplierTotal: {
        amount: row.supplierTotalAmount.toFixed(currencyDigits(supplier)),
        currency: supplier,
      },
      platformFee: {
        amount: row.platformFeeAmount.toFixed(currencyDigits(row.currency)),
        currency: row.currency,
      },
      attempts: row.payments
        .flatMap((payment) => payment.attempts)
        .map((a) => ({
          reference: a.attemptReference,
          method: a.method,
          status: a.status,
          createdAt: a.createdAt.toISOString(),
        })),
      notes: row.notes.map((n) => ({
        case: n.todoCase as TodoCase,
        note: n.note,
        author: n.author.email,
        createdAt: n.createdAt.toISOString(),
      })),
    };
  }
}
