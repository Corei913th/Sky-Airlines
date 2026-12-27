import { PaymentStatus, Prisma } from '@prisma/client';
import { ENV } from '@/config/env';
import type { localBounds } from '../../../infrastructure/persistence/prisma/queries/sales-period';

// What both report readers count, so that the page and the export cannot disagree.
export type Bounds = ReturnType<typeof localBounds>;

export const within = (column: Prisma.Sql, { from, until }: Bounds) =>
  Prisma.sql`${column} >= ${from} AND ${column} < ${until}`;

// Payments that succeeded in the period: the base of every money figure.
export const paidPayments = (bounds: Bounds) => Prisma.sql`
  p.status::text = ${PaymentStatus.SUCCEEDED} AND p.currency = ${ENV.PLATFORM_CURRENCY}
  AND ${within(Prisma.sql`p."completedAt"`, bounds)}`;

// Our fee on a ticket that is still sold.
export const FEE = Prisma.sql`CASE WHEN b."confirmedAt" IS NOT NULL AND b."cancelledAt" IS NULL
  THEN b."platformFeeAmount" ELSE 0 END`;
