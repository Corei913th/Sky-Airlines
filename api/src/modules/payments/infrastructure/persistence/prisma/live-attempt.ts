import { PaymentAttemptStatus, type Prisma } from '@prisma/client';

export const LIVE_ATTEMPT_STATUSES: PaymentAttemptStatus[] = [
  PaymentAttemptStatus.PENDING,
  PaymentAttemptStatus.PROCESSING,
  PaymentAttemptStatus.REQUIRES_ACTION,
];

/** The attempts that can still end in a payment: the partial unique index allows one of them per payment. */
export const LIVE_ATTEMPT: Prisma.PaymentAttemptWhereInput = {
  status: { in: LIVE_ATTEMPT_STATUSES },
};
