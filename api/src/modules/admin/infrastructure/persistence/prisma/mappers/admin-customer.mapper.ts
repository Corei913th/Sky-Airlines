import { Prisma } from '@prisma/client';
import type { AdminCustomer } from '@sky-airlines/contracts';

/** The customer's columns, for a query that joins `"User" u`. */
export const CUSTOMER_COLUMNS = Prisma.sql`u.id AS "customerId", u.email, u."firstName", u."lastName"`;

/** The columns `CUSTOMER_COLUMNS` selects. */
export interface CustomerRow {
  customerId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

export const toCustomer = (user: {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}): AdminCustomer => ({
  id: user.id,
  email: user.email,
  // An account without a name (the super admin) is shown by its e-mail.
  name: [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email,
});

export const customerOf = (row: CustomerRow): AdminCustomer =>
  toCustomer({ ...row, id: row.customerId });
