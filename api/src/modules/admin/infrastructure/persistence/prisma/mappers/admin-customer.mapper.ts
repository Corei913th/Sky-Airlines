import { Prisma } from '@prisma/client';
import type { AdminCustomer } from '@sky-airlines/contracts';

export const CUSTOMER = { select: { id: true, email: true, firstName: true, lastName: true } };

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
  name: [user.firstName, user.lastName].filter(Boolean).join(' '),
});

export const customerOf = (row: CustomerRow): AdminCustomer =>
  toCustomer({ ...row, id: row.customerId });
