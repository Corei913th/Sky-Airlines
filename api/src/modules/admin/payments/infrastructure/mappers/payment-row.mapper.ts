import type { PaymentAttempt } from '@prisma/client';
import type { AdminPaymentRow } from '@sky-airlines/contracts';
import {
  type CustomerRow,
  customerOf,
} from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';
import { toAdminPayment } from '../../../infrastructure/persistence/prisma/mappers/admin-payment.mapper';

export type PaymentRow = PaymentAttempt &
  CustomerRow & { bookingId: string; bookingReference: string | null };

export const toRow = (row: PaymentRow): AdminPaymentRow => ({
  ...toAdminPayment(row),
  bookingId: row.bookingId,
  bookingReference: row.bookingReference,
  customer: customerOf(row),
});
