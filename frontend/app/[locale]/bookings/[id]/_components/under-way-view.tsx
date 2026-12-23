'use client';

import { useTranslations } from 'next-intl';
import { Hourglass } from 'lucide-react';
import { MIN_OFFER_LIFE_MS, type Booking } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { Link } from '@/i18n/navigation';
import { isExpired } from '../_lib/is-expired';
import { BookingTrip } from './booking-trip';
import { OutcomeBlock } from './outcome-block';
import { VerifyButton } from './verify-button';

export function UnderWayView({ booking }: Readonly<{ booking: Booking }>) {
  const t = useTranslations('booking');
  return (
    <div className="space-y-4 lg:space-y-6">
      <div role="status">
        <OutcomeBlock
          icon={Hourglass}
          title={t('underWay')}
          description={t('underWayText')}
          tone="amber"
        >
          <VerifyButton bookingId={booking.id} />
          {/* The server gives back the same attempt, so a closed card page can be reopened without paying twice. */}
          {!isExpired(booking.expiresAt, MIN_OFFER_LIFE_MS) && (
            <Button
              variant="ghost"
              className="h-12"
              nativeButton={false}
              render={<Link href={ROUTES.payment(booking.id)} />}
            >
              {t('reopen')}
            </Button>
          )}
        </OutcomeBlock>
      </div>
      <BookingTrip booking={booking} />
    </div>
  );
}
