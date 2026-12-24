import type { Prisma } from '@prisma/client';
import type { TodoCase } from '@sky-airlines/contracts';
import { LIVE_ATTEMPT } from '../../../../payments/infrastructure/persistence/prisma/live-attempt';

// Duffel may take two hours to show an order; a confirmation takes minutes; a payer has an hour.
const ORDER_UNKNOWN_MS = 2 * 60 * 60_000;
const UNCONFIRMED_MS = 10 * 60_000;
const STUCK_MS = 60 * 60_000;

const PAID = { some: { status: 'SUCCEEDED' as const } };

export interface TodoRule {
  case: TodoCase;
  where: Prisma.BookingWhereInput;
}

/** One query per case. `paidTwice` lists the payments with more than one successful attempt. */
export const todoRules = (now: number, paidTwice: string[]): TodoRule[] => [
  { case: 'PAID_ORDER_FAILED', where: { status: 'FAILED', payments: PAID } },
  {
    case: 'PAID_BOOKING_CLOSED',
    where: { status: { in: ['CANCELLED', 'EXPIRED'] }, payments: PAID },
  },
  { case: 'PAID_TWICE', where: { payments: { some: { id: { in: paidTwice } } } } },
  {
    case: 'ORDER_UNKNOWN',
    where: { status: 'CONFIRMING', updatedAt: { lt: new Date(now - ORDER_UNKNOWN_MS) } },
  },
  {
    case: 'PAID_NOT_CONFIRMED',
    where: {
      status: 'PENDING',
      payments: {
        some: { status: 'SUCCEEDED', completedAt: { lt: new Date(now - UNCONFIRMED_MS) } },
      },
    },
  },
  {
    case: 'PAYMENT_STUCK',
    where: {
      status: { not: 'CONFIRMED' },
      payments: {
        some: {
          status: { not: 'SUCCEEDED' },
          attempts: { some: { ...LIVE_ATTEMPT, createdAt: { lt: new Date(now - STUCK_MS) } } },
        },
      },
    },
  },
];
