'use client';

import { useTranslations } from 'next-intl';
import type { BookingPayment, BookingStatus } from '@sky-airlines/contracts';
import type { Tone } from './status-tone';
import { ToneBadge } from './tone-badge';

export const STATUS_TONE: Record<BookingStatus, Tone> = {
  PENDING: 'warning',
  CONFIRMING: 'warning',
  CONFIRMED: 'success',
  FAILED: 'danger',
  CANCELLED: 'neutral',
  EXPIRED: 'neutral',
};

const PAYMENT_TONE: Record<BookingPayment, Tone> = {
  NONE: 'neutral',
  UNDER_WAY: 'warning',
  FAILED: 'danger',
  PAID: 'success',
};

export function StatusBadge({ status }: Readonly<{ status: BookingStatus }>) {
  const t = useTranslations('status');
  return <ToneBadge tone={STATUS_TONE[status]}>{t(status)}</ToneBadge>;
}

export function PaymentBadge({ payment }: Readonly<{ payment: BookingPayment }>) {
  const t = useTranslations('payment');
  return <ToneBadge tone={PAYMENT_TONE[payment]}>{t(payment)}</ToneBadge>;
}
