import { Prisma } from '@prisma/client';
import type { AdminBookingDetail, TodoCase } from '@sky-airlines/contracts';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import type { Booking } from '../../../../bookings/domain/booking';
import { CUSTOMER, toCustomer } from './admin-customer';

export const BOOKING_INCLUDE = {
  user: CUSTOMER,
  passengers: true,
  services: true,
  slices: { include: { segments: true } },
  payments: { include: { attempts: { orderBy: { createdAt: 'asc' } } } },
  notes: { include: { author: CUSTOMER }, orderBy: { createdAt: 'asc' } },
} satisfies Prisma.BookingInclude;

export type AdminBookingRecord = Prisma.BookingGetPayload<{ include: typeof BOOKING_INCLUDE }>;

const money = (amount: Prisma.Decimal, currency: string) => ({
  amount: amount.toFixed(currencyDigits(currency)),
  currency,
});

export function toBookingDetail(row: AdminBookingRecord, booking: Booking): AdminBookingDetail {
  const paid = row.payments.reduce(
    (sum, payment) => sum.plus(payment.amountPaid),
    new Prisma.Decimal(0),
  );
  const travellers = new Map(row.passengers.map((p) => [p.id, `${p.firstName} ${p.lastName}`]));
  return {
    ...booking,
    expiresAt: booking.expiresAt?.toISOString() ?? null,
    createdAt: booking.createdAt.toISOString(),
    cancelledAt: booking.cancelledAt?.toISOString() ?? null,
    confirmedAt: row.confirmedAt?.toISOString() ?? null,
    customer: toCustomer(row.user),
    contact: { email: row.passengers[0]?.email ?? '', phone: row.passengers[0]?.phone ?? '' },
    supplierOrderId: row.duffelOrderId,
    supplierTotal: money(row.supplierTotalAmount, row.supplierCurrency ?? row.currency),
    platformFee: money(row.platformFeeAmount, row.currency),
    paid: money(paid, row.currency),
    services: row.services.map((service) => ({
      type: service.type,
      name: service.seatDesignator ?? service.name,
      traveller: travellers.get(service.passengerId ?? '') ?? null,
      price: money(service.totalAmount, service.currency),
    })),
    attempts: row.payments
      .flatMap((payment) => payment.attempts)
      .map((a) => ({
        reference: a.attemptReference,
        method: a.method,
        status: a.status,
        amount: money(a.amount, a.currency),
        failureCode: a.failureCode,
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
