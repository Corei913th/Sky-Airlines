import { PaymentStatus, Prisma } from '@prisma/client';
import { BookingStatus, TodoCase } from '@sky-airlines/contracts';
import { LIVE_ATTEMPT_STATUSES } from '../../../../payments/infrastructure/persistence/prisma/live-attempt';
import {
  ORDER_UNKNOWN_MS,
  UNCONFIRMED_MS,
} from '../../../infrastructure/persistence/prisma/queries/case-delays';

// A payer has an hour to finish paying.
const STUCK_MS = 60 * 60_000;

const succeeded = Prisma.sql`${PaymentStatus.SUCCEEDED}::"PaymentStatus"`;
const status = (value: BookingStatus) => Prisma.sql`${value}::"BookingStatus"`;
const hasPayment = (condition: Prisma.Sql) =>
  Prisma.sql`EXISTS (SELECT 1 FROM "Payment" p WHERE p."bookingId" = b.id AND ${condition})`;
// Money still held: once a refund is recorded the case is dealt with.
const PAID = hasPayment(
  Prisma.sql`p.status = ${succeeded} AND p."amountRefunded" < p."amountPaid"`,
);

// An order case dates from the booking's last change, a money case from the payment.
const CHANGED = Prisma.sql`b."updatedAt"`;
// When the money came in.
const PAID_AT = Prisma.sql`COALESCE(
  (SELECT min(p."completedAt") FROM "Payment" p WHERE p."bookingId" = b.id), b."updatedAt")`;
// When the payer last tried.
const LAST_ATTEMPT = Prisma.sql`COALESCE(
  (SELECT max(a."createdAt") FROM "PaymentAttempt" a JOIN "Payment" p ON p.id = a."paymentId"
   WHERE p."bookingId" = b.id), b."createdAt")`;

export interface TodoRule {
  case: TodoCase;
  where: Prisma.Sql;
  since: Prisma.Sql;
}

/** What puts a booking in each case, as conditions on `"Booking" b`. */
export const todoRules = (now: number): TodoRule[] => [
  {
    case: TodoCase.PAID_ORDER_FAILED,
    where: Prisma.sql`b.status = ${status(BookingStatus.FAILED)} AND ${PAID}`,
    since: CHANGED,
  },
  {
    case: TodoCase.PAID_BOOKING_CLOSED,
    where: Prisma.sql`b.status IN (${status(BookingStatus.CANCELLED)}, ${status(BookingStatus.EXPIRED)})
                      AND ${PAID}`,
    since: PAID_AT,
  },
  {
    case: TodoCase.PAID_TWICE,
    where: hasPayment(Prisma.sql`(SELECT count(*) FROM "PaymentAttempt" a
      WHERE a."paymentId" = p.id AND a.status::text = ${PaymentStatus.SUCCEEDED}) > 1`),
    since: PAID_AT,
  },
  {
    case: TodoCase.ORDER_UNKNOWN,
    where: Prisma.sql`b.status = ${status(BookingStatus.CONFIRMING)}
                      AND b."updatedAt" < ${new Date(now - ORDER_UNKNOWN_MS)}`,
    since: CHANGED,
  },
  {
    case: TodoCase.PAID_NOT_CONFIRMED,
    where: Prisma.sql`b.status = ${status(BookingStatus.PENDING)} AND ${hasPayment(
      Prisma.sql`p.status = ${succeeded} AND p."completedAt" < ${new Date(now - UNCONFIRMED_MS)}`,
    )}`,
    since: PAID_AT,
  },
  {
    case: TodoCase.PAYMENT_STUCK,
    where: Prisma.sql`b.status <> ${status(BookingStatus.CONFIRMED)} AND ${hasPayment(
      Prisma.sql`p.status <> ${succeeded} AND EXISTS (
        SELECT 1 FROM "PaymentAttempt" a WHERE a."paymentId" = p.id
          AND a.status::text IN (${Prisma.join(LIVE_ATTEMPT_STATUSES)})
          AND a."createdAt" < ${new Date(now - STUCK_MS)})`,
    )}`,
    since: LAST_ATTEMPT,
  },
];
