import type { ActivityKind, AdminActivity } from '@sky-airlines/contracts';
import {
  type CustomerRow,
  customerOf,
} from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';

export interface ActivityRecord extends CustomerRow {
  bookingId: string;
  kind: ActivityKind;
  reference: string | null;
  at: Date;
}

export const toActivity = (row: ActivityRecord): AdminActivity => ({
  bookingId: row.bookingId,
  kind: row.kind,
  reference: row.reference,
  customer: customerOf(row),
  at: row.at.toISOString(),
});
