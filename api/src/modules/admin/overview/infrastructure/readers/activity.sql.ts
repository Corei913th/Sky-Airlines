import { PaymentStatus, Prisma } from '@prisma/client';
import { ActivityKind, BookingStatus } from '@sky-airlines/contracts';
import { CUSTOMER_COLUMNS } from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';

/** Each thing that happened to a booking, from the dates the tables keep; newest first. */
export const activitySql = (limit: number) => Prisma.sql`
  SELECT e."bookingId", e.kind, e.at, b."bookingReference" AS reference, ${CUSTOMER_COLUMNS}
  FROM (
    SELECT id AS "bookingId", ${ActivityKind.CREATED}::text AS kind, "createdAt" AS at FROM "Booking"
    UNION ALL
    SELECT id, ${ActivityKind.CONFIRMED}, "confirmedAt" FROM "Booking" WHERE "confirmedAt" IS NOT NULL
    UNION ALL
    SELECT id, ${ActivityKind.CANCELLED}, "cancelledAt" FROM "Booking" WHERE "cancelledAt" IS NOT NULL
    UNION ALL
    SELECT id, ${ActivityKind.FAILED}, "updatedAt" FROM "Booking"
    WHERE status::text = ${BookingStatus.FAILED}
    UNION ALL
    SELECT "bookingId", ${ActivityKind.PAID}, "completedAt" FROM "Payment"
    WHERE status::text = ${PaymentStatus.SUCCEEDED} AND "completedAt" IS NOT NULL
  ) e
  JOIN "Booking" b ON b.id = e."bookingId"
  JOIN "User" u ON u.id = b."userId"
  ORDER BY e.at DESC, e."bookingId"
  LIMIT ${limit}`;
