'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Booking } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { Link } from '@/i18n/navigation';
import { shortReference } from '../_lib/short-reference';
import { BookingTrip } from './booking-trip';
import { VerifyButton } from './verify-button';

// An order that works takes seconds: past this, the screen stops pretending it is about to finish.
const SLOW_AFTER_MS = 45_000;
const DOTS = [0, 1, 2];

export function ConfirmingView({ booking }: Readonly<{ booking: Booking }>) {
  const reduceMotion = useReducedMotion();
  const t = useTranslations('booking');
  const common = useTranslations('common');
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-4 lg:space-y-6">
      <section
        role="status"
        className="space-y-3 rounded-xl border bg-card p-4 text-center shadow-sm sm:p-6"
      >
        <h1 className="text-2xl font-bold sm:text-3xl">{t(slow ? 'slowTitle' : 'finalising')}</h1>
        {slow ? (
          <>
            <p className="text-base font-medium text-foreground">
              {t('slow', { reference: shortReference(booking.id) })}
            </p>
            <Button
              variant="outline"
              className="h-12"
              nativeButton={false}
              render={<Link href={ROUTES.bookings} />}
            >
              {common('seeTrips')}
            </Button>
          </>
        ) : (
          <>
            <div aria-hidden className="flex justify-center gap-2">
              {DOTS.map((dot) => (
                <motion.span
                  key={dot}
                  className="size-2.5 rounded-full bg-primary"
                  animate={reduceMotion ? undefined : { opacity: [0.25, 1, 0.25] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: dot * 0.2 }}
                />
              ))}
            </div>
            <p className="text-base text-foreground">{t('updates')}</p>
          </>
        )}
        <div className="mx-auto max-w-sm">
          <VerifyButton bookingId={booking.id} />
        </div>
      </section>
      <BookingTrip booking={booking} />
    </div>
  );
}
