import { PaymentStatus, Prisma } from '@prisma/client';
import { BookingStatus, PaymentAttemptStatus } from '@sky-airlines/contracts';
import {
  ORDER_UNKNOWN_MS,
  UNCONFIRMED_MS,
} from '../../../infrastructure/persistence/prisma/queries/case-delays';

// An attempt, up to who pays: attempt → payment → booking → customer.
export const FROM = Prisma.sql`
  FROM "PaymentAttempt" a
  JOIN "Payment" p ON p.id = a."paymentId"
  JOIN "Booking" b ON b.id = p."bookingId"
  JOIN "User" u ON u.id = b."userId"`;

// the gateways' word for "the money was taken".
const CAPTURED_EVENT = 'payment.complete';

export const taken = (attempt: Prisma.Sql) =>
  Prisma.sql`${attempt}.status::text = ${PaymentAttemptStatus.SUCCEEDED}`;

/**
 * Where an attempt's money and its booking disagree. A booking being confirmed is given the same
 * delays as the to-do list, so a ticket being issued is not flagged.
 */
export const mismatchSql = (now: number) => {
  const booking = (...statuses: BookingStatus[]) =>
    Prisma.sql`b.status::text IN (${Prisma.join(statuses)})`;
  const closed = booking(BookingStatus.FAILED, BookingStatus.CANCELLED, BookingStatus.EXPIRED);
  const late = Prisma.sql`(
    (${booking(BookingStatus.PENDING)} AND a."completedAt" < ${new Date(now - UNCONFIRMED_MS)})
    OR (${booking(BookingStatus.CONFIRMING)} AND b."updatedAt" < ${new Date(now - ORDER_UNKNOWN_MS)}))`;
  const twice = Prisma.sql`EXISTS (SELECT 1 FROM "PaymentAttempt" o
    WHERE o."paymentId" = a."paymentId" AND o.id <> a.id AND ${taken(Prisma.sql`o`)})`;
  // Taken according to the provider, refused by us: too little, or the wrong currency.
  const refused = Prisma.sql`EXISTS (SELECT 1 FROM "PaymentEvent" e
    WHERE e."attemptId" = a.id AND e.type = ${CAPTURED_EVENT})`;

  return Prisma.sql`(
    (${taken(Prisma.sql`a`)} AND ((${closed} AND p."amountRefunded" < p."amountPaid") OR ${late} OR ${twice}))
    OR (NOT (${taken(Prisma.sql`a`)}) AND ${refused})
    OR (${booking(BookingStatus.CONFIRMED)} AND p.status::text <> ${PaymentStatus.SUCCEEDED}))`;
};
