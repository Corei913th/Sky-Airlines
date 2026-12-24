'use client';

import { useTranslations } from 'next-intl';
import { pageLocale } from '@/lib/i18n/page-locale';
import { Ban, CheckCircle2, Clock, Hourglass, TimerOff, TriangleAlert } from 'lucide-react';
import { format } from 'date-fns';
import { BookingStatus, Locale, type Booking } from '@sky-airlines/contracts';
import { Badge } from '@/components/ui/badge';

// date-fns pattern, e.g. "14 h 05"
const HOUR_FORMAT = "H 'h' mm";

const AMBER =
  'border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200';
const GREEN =
  'border-green-600/30 bg-green-100 text-green-800 dark:border-green-500/30 dark:bg-green-500/15 dark:text-green-300';

const BADGES = {
  PENDING: { icon: Clock, variant: 'outline', tone: AMBER },
  CONFIRMING: { icon: Hourglass, variant: 'outline', tone: '' },
  CONFIRMED: { icon: CheckCircle2, variant: 'outline', tone: GREEN },
  FAILED: { icon: TriangleAlert, variant: 'destructive', tone: '' },
  CANCELLED: { icon: Ban, variant: 'outline', tone: '' },
  EXPIRED: { icon: TimerOff, variant: 'outline', tone: '' },
} as const;

function useDetail({ expiresAt, reference }: Booking, status: BookingStatus) {
  const t = useTranslations('trips');
  const common = useTranslations('common');

  if (status === BookingStatus.PENDING && expiresAt) {
    return common('validUntil', {
      time: format(new Date(expiresAt), pageLocale() === Locale.FR ? HOUR_FORMAT : 'HH:mm'),
    });
  }
  if (status === BookingStatus.CONFIRMED && reference) return t('reference', { reference });
  return null;
}

export function TripStatusBadge({
  booking,
  status,
}: Readonly<{ booking: Booking; status: BookingStatus }>) {
  const { icon: Icon, variant, tone } = BADGES[status];
  const t = useTranslations('trips.status');
  const detail = useDetail(booking, status);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Badge variant={variant} className={tone}>
        <Icon aria-hidden />
        {t(status)}
      </Badge>
      {detail && (
        <span className="inline-flex h-6 items-center text-sm font-medium text-foreground">
          {detail}
        </span>
      )}
    </div>
  );
}
