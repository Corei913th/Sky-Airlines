import { Prisma } from '@prisma/client';
import { PaymentAttemptStatus } from '@sky-airlines/contracts';
import { LIVE_ATTEMPT_STATUSES } from '../../../../payments/infrastructure/persistence/prisma/live-attempt';

// A payment attempt that took the money, and one still under way; any other was refused.
export const SUCCEEDED = Prisma.sql`status::text = ${PaymentAttemptStatus.SUCCEEDED}`;
export const LIVE = Prisma.sql`status::text IN (${Prisma.join(LIVE_ATTEMPT_STATUSES)})`;
