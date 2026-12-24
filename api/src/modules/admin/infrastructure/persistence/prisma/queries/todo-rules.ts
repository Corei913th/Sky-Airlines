import { PaymentStatus, type Prisma } from '@prisma/client';
import { BookingStatus, TodoCase } from '@sky-airlines/contracts';
import { LIVE_ATTEMPT } from '../../../../../payments/infrastructure/persistence/prisma/live-attempt';

// Duffel may take two hours to show an order; a confirmation takes minutes; a payer has an hour.
const ORDER_UNKNOWN_MS = 2 * 60 * 60_000;
const UNCONFIRMED_MS = 10 * 60_000;
const STUCK_MS = 60 * 60_000;

const PAID = { some: { status: PaymentStatus.SUCCEEDED } };

export interface TodoRule {
  case: TodoCase;
  where: Prisma.BookingWhereInput;
}

/** One query per case. `paidTwice` lists the payments with more than one successful attempt. */
export const todoRules = (now: number, paidTwice: string[]): TodoRule[] => [
  { case: TodoCase.PAID_ORDER_FAILED, where: { status: BookingStatus.FAILED, payments: PAID } },
  {
    case: TodoCase.PAID_BOOKING_CLOSED,
    where: { status: { in: [BookingStatus.CANCELLED, BookingStatus.EXPIRED] }, payments: PAID },
  },
  { case: TodoCase.PAID_TWICE, where: { payments: { some: { id: { in: paidTwice } } } } },
  {
    case: TodoCase.ORDER_UNKNOWN,
    where: {
      status: BookingStatus.CONFIRMING,
      updatedAt: { lt: new Date(now - ORDER_UNKNOWN_MS) },
    },
  },
  {
    case: TodoCase.PAID_NOT_CONFIRMED,
    where: {
      status: BookingStatus.PENDING,
      payments: {
        some: {
          status: PaymentStatus.SUCCEEDED,
          completedAt: { lt: new Date(now - UNCONFIRMED_MS) },
        },
      },
    },
  },
  {
    case: TodoCase.PAYMENT_STUCK,
    where: {
      status: { not: BookingStatus.CONFIRMED },
      payments: {
        some: {
          status: { not: PaymentStatus.SUCCEEDED },
          attempts: { some: { ...LIVE_ATTEMPT, createdAt: { lt: new Date(now - STUCK_MS) } } },
        },
      },
    },
  },
];
