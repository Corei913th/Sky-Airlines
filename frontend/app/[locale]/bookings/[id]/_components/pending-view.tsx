'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { CreditCard, Hourglass } from 'lucide-react';
import type { Booking } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { StickyActionBar } from '@/components/sticky-action-bar';
import { ROUTES } from '@/constants/routes';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { formatClock } from '../_lib/format-clock';
import { isExpired } from '../_lib/is-expired';
import { BookingTrip } from './booking-trip';
import { CancelBookingDialog } from './cancel-booking-dialog';
import { ClosedView } from './closed-view';
import { DeadlineBadge } from './deadline-badge';
import { DebitNotice } from './debit-notice';

const CLOCK_TICK_MS = 1000;

export function PendingView({ booking }: Readonly<{ booking: Booking }>) {
  const show = useDisplayAmount();
  const t = useTranslations('booking');
  const common = useTranslations('common');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), CLOCK_TICK_MS);
    return () => clearInterval(clock);
  }, []);

  if (booking.expiresAt && isExpired(booking.expiresAt)) {
    return <ClosedView kind="EXPIRED" booking={booking} />;
  }
  const left = booking.expiresAt
    ? Math.max(0, Math.floor((Date.parse(booking.expiresAt) - now) / CLOCK_TICK_MS))
    : null;

  return (
    <div className="space-y-4 pb-28 lg:space-y-6 lg:pb-0">
      <section
        role="status"
        className="space-y-3 rounded-xl border bg-card p-4 text-center shadow-sm sm:p-6"
      >
        <Hourglass aria-hidden className="mx-auto size-10 text-primary" />
        <h1 className="text-2xl font-bold sm:text-3xl">{t('pending')}</h1>
        {left !== null && (
          <DeadlineBadge>
            <span aria-hidden className="tabular-nums">
              {t('timeLeft', { time: formatClock(left) })}
            </span>
          </DeadlineBadge>
        )}
        <p className="text-2xl font-bold">{formatMoney(show(booking.total))}</p>
        <DebitNotice total={booking.total} />
        <div className="mx-auto flex max-w-sm flex-col gap-2">
          <StickyActionBar>
            <Button
              className="h-12 w-full text-base font-bold"
              nativeButton={false}
              render={<Link href={ROUTES.payment(booking.id)} />}
            >
              {common('pay', { amount: formatMoney(booking.total) })}
              <CreditCard aria-hidden className="size-5" />
            </Button>
          </StickyActionBar>
          <CancelBookingDialog bookingId={booking.id} label={t('cancel')} />
        </div>
      </section>
      <BookingTrip booking={booking} />
    </div>
  );
}
