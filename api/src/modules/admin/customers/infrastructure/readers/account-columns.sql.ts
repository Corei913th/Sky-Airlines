import { Prisma } from '@prisma/client';

// What every read of an account returns.
export const ACCOUNT_COLUMNS = Prisma.sql`
  u.id, u.email, u."firstName", u."lastName", u.role::text AS role, u."createdAt", u."deactivatedAt",
  (SELECT count(*)::int FROM "Booking" b WHERE b."userId" = u.id) AS bookings`;
