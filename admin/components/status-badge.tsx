'use client';

import { useTranslations } from 'next-intl';
import type { BookingPayment, BookingStatus } from '@sky-airlines/contracts';
import { Badge } from '@/components/ui/badge';

const STATUS = {
  PENDING: 'outline',
  CONFIRMING: 'secondary',
  CONFIRMED: 'default',
  FAILED: 'destructive',
  CANCELLED: 'outline',
  EXPIRED: 'outline',
} as const;

export function StatusBadge({ status }: Readonly<{ status: BookingStatus }>) {
  const t = useTranslations('status');
  return <Badge variant={STATUS[status]}>{t(status)}</Badge>;
}

export function PaymentBadge({ payment }: Readonly<{ payment: BookingPayment }>) {
  const t = useTranslations('payment');
  return <Badge variant={payment === 'PAID' ? 'default' : 'outline'}>{t(payment)}</Badge>;
}
