'use client';

import { useTranslations } from 'next-intl';
import { INTL_LOCALES, pageLocale } from '@/lib/i18n/page-locale';
import { Link } from '@/i18n/navigation';
import { ArrowRight, Clock, Plane, X } from 'lucide-react';
import { MotionConfig, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useBookings } from '@/hooks/queries/bookings/use-bookings';
import { useAuthContext } from '@/providers/auth-provider';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { ROUTES } from '@/constants/routes';
import { minutesLeft } from './format-time-left';
import { pickResumableBooking } from './pick-resumable-booking';
import { useDismissedBooking } from './use-dismissed-booking';
import { useNow } from './use-now';

export function ResumeBookingBanner() {
  const { isConnected } = useAuthContext();
  const { data } = useBookings();
  const now = useNow();
  const booking = isConnected && data ? pickResumableBooking(data, now) : null;
  const { dismissed, dismiss } = useDismissedBooking(booking?.id);
  const show = useDisplayAmount();
  const t = useTranslations('booking');
  const first = booking?.slices[0];
  if (!booking || !first || dismissed) return null;

  const date = new Date(first.departingAt.slice(0, 10) + 'T12:00:00').toLocaleDateString(
    INTL_LOCALES[pageLocale()],
    {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    },
  );

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        role="region"
        aria-label={t('resume')}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="border-b border-primary/20 bg-primary/5 dark:bg-primary/10"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
          <span className="hidden size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground sm:flex">
            <Plane aria-hidden className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-foreground">
              {t('resumeText', { origin: first.originName, destination: first.destinationName })}
            </p>
            <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
              <span className="capitalize">{date}</span>
              <span className="font-medium text-foreground">
                {formatMoney(show(booking.total))}
              </span>
              {booking.expiresAt && (
                <span className="flex items-center gap-1 tabular-nums">
                  <Clock aria-hidden className="size-3.5" />
                  {t('minutesLeft', { minutes: minutesLeft(booking.expiresAt, now) })}
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              className="h-12 flex-1 sm:flex-none"
              nativeButton={false}
              render={<Link href={ROUTES.payment(booking.id)} />}
            >
              {t('resumePay')}
              <ArrowRight aria-hidden data-icon="inline-end" />
            </Button>
            <Button variant="ghost" className="h-12" onClick={dismiss}>
              <X aria-hidden data-icon="inline-start" />
              {t('ignore')}
            </Button>
          </div>
        </div>
      </motion.section>
    </MotionConfig>
  );
}
