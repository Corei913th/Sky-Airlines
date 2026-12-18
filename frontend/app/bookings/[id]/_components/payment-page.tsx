'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/constants/routes';
import { useBooking } from '@/hooks/queries/bookings/use-booking';
import { useAuthContext } from '@/providers/auth-provider';
import { isExpired } from '../_lib/is-expired';
import { BookingSummary } from './booking-summary';
import { ClosedView } from './closed-view';
import { PaymentForm } from './payment-form';

export function PaymentPage({ id }: Readonly<{ id: string }>) {
  const router = useRouter();
  const { isConnected, isLoadingProfile } = useAuthContext();
  const { data: booking, error, refetch } = useBooking(id);
  const [expired, setExpired] = useState(false);
  const status = booking?.status;

  useEffect(() => {
    if (!isLoadingProfile && !isConnected) {
      router.replace(`${ROUTES.login}?next=${encodeURIComponent(ROUTES.payment(id))}`);
    } else if (status && status !== 'PENDING') router.replace(ROUTES.booking(id));
  }, [isLoadingProfile, isConnected, status, id, router]);

  let content = (
    <Skeleton className="h-96 w-full rounded-xl motion-reduce:animate-none" aria-busy />
  );
  if (error) content = <ClosedView kind="NOT_FOUND" error={error} onRetry={() => void refetch()} />;
  else if (booking?.status === 'PENDING') {
    content =
      expired || isExpired(booking.expiresAt) ? (
        <ClosedView kind="RATE_EXPIRED" booking={booking} />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
          <PaymentForm booking={booking} onExpired={() => setExpired(true)} />
          <BookingSummary booking={booking} />
        </div>
      );
  }

  return <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{content}</div>;
}
