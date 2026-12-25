'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { BookingPayment, BookingStatus, MIN_OFFER_LIFE_MS } from '@sky-airlines/contracts';
import { useRouter } from '@/i18n/navigation';
import { PageHeader } from '@/components/page-header';
import { StepIndicator } from '@/components/step-indicator';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/constants/routes';
import { useBooking } from '@/hooks/queries/bookings/use-booking';
import { useAuthContext } from '@/providers/auth-provider';
import { isExpired } from '../_lib/is-expired';
import { BookingSummary } from './booking-summary';
import { ClosedKind, ClosedView } from './closed-view';
import { PaymentForm } from './payment-form';

export function PaymentPage({ id }: Readonly<{ id: string }>) {
  const router = useRouter();
  const t = useTranslations('pay');
  const { isConnected, isLoadingProfile } = useAuthContext();
  const { data: booking, error, refetch } = useBooking(id);
  const [expired, setExpired] = useState(false);
  const status = booking?.status;
  const paid = booking?.payment === BookingPayment.PAID;

  useEffect(() => {
    if (!isLoadingProfile && !isConnected) {
      router.replace(`${ROUTES.login}?next=${encodeURIComponent(ROUTES.payment(id))}`);
    } else if (paid || (status && status !== BookingStatus.PENDING))
      router.replace(ROUTES.booking(id));
  }, [isLoadingProfile, isConnected, status, paid, id, router]);

  let content = (
    <Skeleton className="h-96 w-full rounded-xl motion-reduce:animate-none" aria-busy />
  );
  if (error)
    content = (
      <ClosedView kind={ClosedKind.NOT_FOUND} error={error} onRetry={() => void refetch()} />
    );
  else if (booking?.status === BookingStatus.PENDING) {
    content =
      // A payment under way keeps its screen, however little is left of the offer.
      booking.payment !== BookingPayment.UNDER_WAY &&
      (expired || isExpired(booking.expiresAt, MIN_OFFER_LIFE_MS)) ? (
        <ClosedView kind={ClosedKind.UNAVAILABLE} booking={booking} />
      ) : (
        <>
          <div className="mb-6 space-y-3">
            <StepIndicator current={1} />
            <PageHeader title={t('title')} description={t('text')} />
          </div>
          <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem] lg:gap-6">
            <PaymentForm booking={booking} onExpired={() => setExpired(true)} />
            <BookingSummary booking={booking} />
          </div>
        </>
      );
  }

  return <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">{content}</div>;
}
