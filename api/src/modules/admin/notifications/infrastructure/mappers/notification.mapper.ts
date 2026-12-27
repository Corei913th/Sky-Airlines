import type { Prisma } from '@prisma/client';
import type { AdminNotification, NotificationType } from '@sky-airlines/contracts';
import { money } from '../../../infrastructure/persistence/prisma/mappers/admin-payment.mapper';

export interface NotificationRow {
  type: NotificationType;
  at: Date;
  bookingId: string;
  reference: string | null;
  email: string;
  amount: Prisma.Decimal | null;
  currency: string;
}

export const toNotification = ({
  amount,
  currency,
  at,
  ...row
}: NotificationRow): AdminNotification => ({
  ...row,
  at: at.toISOString(),
  amount: amount && money(amount, currency),
  case: null,
});
