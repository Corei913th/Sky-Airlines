import { Prisma } from '@prisma/client';
import { BookingStatus } from '@sky-airlines/contracts';
import type { SalesPeriod } from '../../../infrastructure/persistence/prisma/queries/sales-period';
import { LIVE, SUCCEEDED } from './attempt-states.sql';

/** The period's counts. Conversion follows the bookings created in it, whenever they were paid. */
export const periodCountsSql = ({ from, until }: SalesPeriod) => {
  const created = Prisma.sql`"createdAt" >= ${from} AND "createdAt" < ${until}`;

  return Prisma.sql`
    SELECT (SELECT count(*)::int FROM "Booking" WHERE status::text = ${BookingStatus.FAILED}
              AND "updatedAt" >= ${from} AND "updatedAt" < ${until}) AS failed,
           (SELECT count(*)::int FROM "Booking"
              WHERE "cancelledAt" >= ${from} AND "cancelledAt" < ${until}) AS cancelled,
           (SELECT count(*)::int FROM "PaymentAttempt" WHERE ${created} AND ${SUCCEEDED}) AS paid,
           (SELECT count(*)::int FROM "PaymentAttempt"
              WHERE ${created} AND NOT (${SUCCEEDED}) AND NOT (${LIVE})) AS refused,
           (SELECT COALESCE(round(100.0 * count(*) FILTER (
                     WHERE status::text = ${BookingStatus.CONFIRMED}) / NULLIF(count(*), 0), 1), 0)::float
              FROM "Booking" WHERE ${created}) AS conversion`;
};
