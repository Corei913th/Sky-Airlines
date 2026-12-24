import { Prisma } from '@prisma/client';
import type { AdminBookingDetail, TodoCase } from '@sky-airlines/contracts';
import type { Booking } from '../../../../../bookings/domain/booking';
import { CUSTOMER, toCustomer } from './admin-customer.mapper';
import { money, toAdminPayment } from './admin-payment.mapper';

// One booking by its key, loaded as the domain mapper shared with the customer's side expects it.
export const BOOKING_DETAIL_INCLUDE = {
  user: CUSTOMER,
  passengers: true,
  services: true,
  slices: { include: { segments: true } },
  payments: {
    include: {
      attempts: { orderBy: { createdAt: 'asc' } },
      events: { select: { type: true, occurredAt: true }, orderBy: { occurredAt: 'asc' } },
    },
  },
  notes: { include: { author: CUSTOMER }, orderBy: { createdAt: 'asc' } },
} satisfies Prisma.BookingInclude;

type Row = Prisma.BookingGetPayload<{ include: typeof BOOKING_DETAIL_INCLUDE }>;

export function toBookingDetail(row: Row, booking: Booking): AdminBookingDetail {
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
    attempts: row.payments.flatMap((payment) => payment.attempts).map(toAdminPayment),
    events: row.payments
      .flatMap((payment) => payment.events)
      .map(({ type, occurredAt }) => ({ type, occurredAt: occurredAt.toISOString() })),
    notes: row.notes.map((n) => ({
      case: n.todoCase as TodoCase,
      note: n.note,
      author: n.author.email,
      createdAt: n.createdAt.toISOString(),
    })),
  };
}
