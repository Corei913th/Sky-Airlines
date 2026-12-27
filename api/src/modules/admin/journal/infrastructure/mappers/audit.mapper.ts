import type { Prisma } from '@prisma/client';
import type { AdminAuditEntry, AuditAction } from '@sky-airlines/contracts';

export const AUDIT_INCLUDE = {
  author: { select: { email: true } },
  user: { select: { id: true, email: true } },
  booking: { select: { id: true, bookingReference: true } },
} satisfies Prisma.AuditEntryInclude;

export const toAuditEntry = (
  row: Prisma.AuditEntryGetPayload<{ include: typeof AUDIT_INCLUDE }>,
): AdminAuditEntry => ({
  id: row.id,
  action: row.action as AuditAction,
  author: row.author.email,
  at: row.createdAt.toISOString(),
  booking: row.booking && { id: row.booking.id, reference: row.booking.bookingReference },
  user: row.user,
  detail: row.detail,
});
