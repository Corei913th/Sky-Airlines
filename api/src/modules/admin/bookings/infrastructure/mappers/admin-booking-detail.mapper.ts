import {
  type Booking,
  type BookingNote,
  type BookingPassenger,
  type BookingSegment,
  type BookingService,
  type BookingSlice,
  type Payment,
  type PaymentAttempt,
  type PaymentEvent,
  Prisma,
} from '@prisma/client';
import type { AdminBookingDetail, TodoCase } from '@sky-airlines/contracts';
import type { Booking as DomainBooking } from '../../../../bookings/domain/booking';
import {
  type CustomerRow,
  customerOf,
} from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';
import {
  money,
  toAdminPayment,
} from '../../../infrastructure/persistence/prisma/mappers/admin-payment.mapper';

/** A booking and everything its page shows, as the reader's queries load it. */
export type AdminBookingRecord = Booking &
  CustomerRow & {
    passengers: BookingPassenger[];
    services: BookingService[];
    slices: Array<BookingSlice & { segments: BookingSegment[] }>;
    payments: Array<
      Payment & {
        attempts: PaymentAttempt[];
        events: Array<Pick<PaymentEvent, 'type' | 'occurredAt'>>;
      }
    >;
    notes: Array<BookingNote & { authorEmail: string }>;
  };

export function toBookingDetail(
  row: AdminBookingRecord,
  booking: DomainBooking,
): AdminBookingDetail {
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
    customer: customerOf(row),
    contact: { email: row.passengers[0]?.email ?? '', phone: row.passengers[0]?.phone ?? '' },
    supplierOrderId: row.duffelOrderId,
    supplierTotal: money(row.supplierTotalAmount, row.supplierCurrency ?? row.currency),
    platformFee: money(row.platformFeeAmount, row.currency),
    paid: money(paid, row.currency),
    refunded: money(
      row.payments.reduce((sum, p) => sum.plus(p.amountRefunded), new Prisma.Decimal(0)),
      row.currency,
    ),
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
      author: n.authorEmail,
      createdAt: n.createdAt.toISOString(),
    })),
  };
}
