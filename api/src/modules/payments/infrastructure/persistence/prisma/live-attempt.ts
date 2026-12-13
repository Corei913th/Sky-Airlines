import type { Prisma } from '@prisma/client';

/** The attempts that can still end in a payment: the partial unique index allows one of them per payment. */
export const LIVE_ATTEMPT: Prisma.PaymentAttemptWhereInput = {
  status: { in: ['PENDING', 'PROCESSING', 'REQUIRES_ACTION'] },
};
