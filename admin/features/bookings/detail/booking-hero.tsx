import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { PaymentBadge, StatusBadge } from '@/components/status-badge';
import { TONE_CLASS } from '@/components/status-tone';
import { Card } from '@/components/ui/card';
import { flightTime, money } from '@/lib/format';
import { cn } from '@/lib/utils';
import { bookingVerdict } from './booking-verdict';
import { QuickActions } from './quick-actions';

const ICONS = {
  success: 'circleCheck',
  warning: 'clock',
  danger: 'warning',
  neutral: 'info',
} as const;

export function BookingHero({ booking }: Readonly<{ booking: AdminBookingDetail }>) {
  const t = useTranslations();
  const locale = useLocale();
  const verdict = bookingVerdict(booking);
  const Icon = Icons[ICONS[verdict.tone]];
  const [first] = booking.slices;

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className={cn('flex items-center gap-3 border-b px-6 py-4', TONE_CLASS[verdict.tone])}>
        <Icon className="size-7 shrink-0" />
        <div>
          <p className="text-lg font-semibold">{t(`verdict.${verdict.key}.title`)}</p>
          <p className="text-foreground/80 text-sm">{t(`verdict.${verdict.key}.hint`)}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-6 p-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground font-mono text-sm">
              {booking.reference ?? booking.id.slice(0, 8).toUpperCase()}
            </span>
            <StatusBadge status={booking.status} />
            <PaymentBadge payment={booking.payment} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            {booking.slices.map((slice) => `${slice.origin} → ${slice.destination}`).join(' · ')}
          </h1>
          <p className="text-muted-foreground text-sm">
            {booking.slices
              .map((slice) => `${slice.originName} → ${slice.destinationName}`)
              .join(' · ')}
          </p>
          <p className="font-medium">
            {first && flightTime(first.departingAt, locale)} · {booking.customer.name}
          </p>
        </div>
        <div className="text-right">
          <p className="text-muted-foreground text-sm">{t('bookings.total')}</p>
          <p className="text-4xl font-bold tracking-tight tabular-nums">
            {money(booking.total, locale)}
          </p>
        </div>
      </div>
      <QuickActions booking={booking} actionable={verdict.actionable} />
    </Card>
  );
}
