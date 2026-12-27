import type { Prisma } from '@prisma/client';
import type {
  Airline,
  AdminBookingRow,
  BookingPayment,
  BookingStatus,
} from '@sky-airlines/contracts';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import {
  type CustomerRow,
  customerOf,
} from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';

/** A row of `bookingPageSql`. */
export interface BookingListRecord extends CustomerRow {
  id: string;
  bookingReference: string | null;
  status: BookingStatus;
  payment: BookingPayment;
  customerTotalAmount: Prisma.Decimal;
  currency: string;
  createdAt: Date;
  route: string | null;
  airports: string | null;
  airlines: Airline[] | null;
  departingAt: Date | null;
}

export const toBookingRow = (row: BookingListRecord): AdminBookingRow => ({
  id: row.id,
  reference: row.bookingReference,
  status: row.status,
  payment: row.payment,
  total: {
    amount: row.customerTotalAmount.toFixed(currencyDigits(row.currency)),
    currency: row.currency,
  },
  customer: customerOf(row),
  route: row.route ?? '',
  airports: row.airports ?? '',
  airlines: row.airlines ?? [],
  // The airport's local time, stored as if it were UTC: it carries no offset.
  departingAt: row.departingAt?.toISOString().slice(0, 19) ?? null,
  createdAt: row.createdAt.toISOString(),
});
