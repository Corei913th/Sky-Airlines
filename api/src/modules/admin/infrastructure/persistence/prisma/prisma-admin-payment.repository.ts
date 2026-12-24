import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { AdminPage, AdminPaymentRow, AdminPaymentsQuery } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AdminPaymentRepository } from '../../../domain/repositories/admin-payment.repository';
import { CUSTOMER, toCustomer } from './mappers/admin-customer.mapper';
import { toAdminPayment } from './mappers/admin-payment.mapper';

const ORDER_BY = {
  'createdAt.desc': { createdAt: 'desc' },
  'createdAt.asc': { createdAt: 'asc' },
  'amount.desc': { amount: 'desc' },
  'amount.asc': { amount: 'asc' },
} satisfies Record<AdminPaymentsQuery['sort'], Prisma.PaymentAttemptOrderByWithRelationInput>;

@Injectable()
export class PrismaAdminPaymentRepository implements AdminPaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: AdminPaymentsQuery): Promise<AdminPage<AdminPaymentRow>> {
    const { page, perPage, sort, q, status, method } = query;
    const match = { contains: q, mode: 'insensitive' as const };
    const where: Prisma.PaymentAttemptWhereInput = {
      status,
      method,
      ...(q && {
        OR: [
          { attemptReference: match },
          { providerTransactionId: match },
          { payment: { booking: { bookingReference: match } } },
          { payment: { booking: { user: { email: match } } } },
        ],
      }),
    };
    const [rows, total] = await Promise.all([
      this.prisma.paymentAttempt.findMany({
        where,
        include: {
          payment: {
            select: { booking: { select: { id: true, bookingReference: true, user: CUSTOMER } } },
          },
        },
        orderBy: ORDER_BY[sort],
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      this.prisma.paymentAttempt.count({ where }),
    ]);
    const items = rows.map(({ payment: { booking }, ...attempt }) => ({
      ...toAdminPayment(attempt),
      bookingId: booking.id,
      bookingReference: booking.bookingReference,
      customer: toCustomer(booking.user),
    }));
    return { items, total, pageSize: perPage };
  }
}
