import type { Prisma } from '@prisma/client';
import type { AdminUser } from '@sky-airlines/contracts';
import { toCustomer } from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';

export type AccountRow = Omit<AdminUser, 'name' | 'createdAt' | 'deactivatedAt'> & {
  firstName: string | null;
  lastName: string | null;
  createdAt: Date;
  deactivatedAt: Date | null;
};

export type AccountDetailRow = AccountRow & {
  phone: string | null;
  trips: number;
  paid: Prisma.Decimal;
};

export const toAccount = (row: AccountRow): AdminUser => ({
  ...toCustomer(row),
  role: row.role,
  createdAt: row.createdAt.toISOString(),
  bookings: row.bookings,
  deactivatedAt: row.deactivatedAt?.toISOString() ?? null,
});
