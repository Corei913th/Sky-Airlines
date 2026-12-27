'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { useRouter } from '@/i18n/navigation';
import { BookingPayment, BookingStatus as Status } from '@sky-airlines/contracts';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/constants/routes';
import { useBooking } from '@/hooks/queries/bookings/use-booking';
import { useToast } from '@/hooks/use-toast';
import { useAuthContext } from '@/providers/auth-provider';
import { ClosedKind, ClosedView } from './closed-view';
import { ConfirmedView } from './confirmed-view';
import { ConfirmingView } from './confirming-view';
import { FailedView } from './failed-view';
import { PendingView } from './pending-view';

export function BookingStatus({ id }: Readonly<{ id: string }>) {
  const router = useRouter();
  const toast = useToast();
  const t = useTranslations('booking');
  const { isConnected, isLoadingProfile } = useAuthContext();
  const { data: booking, error, refetch } = useBooking(id, { poll: true });
  const previous = useRef<Status>(undefined);
  const status = booking?.status;

  useEffect(() => {
    if (!isLoadingProfile && !isConnected) {
      router.replace(`${ROUTES.login}?next=${encodeURIComponent(ROUTES.booking(id))}`);
    }
  }, [isLoadingProfile, isConnected, id, router]);

  useEffect(() => {
    if (status === Status.CONFIRMED && previous.current && previous.current !== Status.CONFIRMED) {
      toast.success(t('ready'));
    }
    previous.current = status;
  }, [status, toast, t]);

  let content = (
    <Skeleton className="h-96 w-full rounded-xl motion-reduce:animate-none" aria-busy />
  );
  if (error && !booking)
    content = (
      <ClosedView kind={ClosedKind.NOT_FOUND} error={error} onRetry={() => void refetch()} />
    );
  // Paid, yet closed without a ticket: say the money was received, never that nothing is owed.
  else if (
    booking?.payment === BookingPayment.PAID &&
    !booking.reference &&
    ([Status.CANCELLED, Status.EXPIRED] as Status[]).includes(booking.status)
  )
    content = <FailedView bookingId={booking.id} />;
  else if (
    booking?.status === Status.CONFIRMING ||
    (booking?.payment === BookingPayment.PAID && booking.status === Status.PENDING)
  )
    content = <ConfirmingView booking={booking} />;
  else if (booking?.status === Status.PENDING) content = <PendingView booking={booking} />;
  else if (booking?.status === Status.CONFIRMED) content = <ConfirmedView booking={booking} />;
  else if (booking?.status === Status.FAILED) content = <FailedView bookingId={booking.id} />;
  else if (booking?.status === Status.CANCELLED)
    content = <ClosedView kind={ClosedKind.CANCELLED} booking={booking} />;
  else if (booking?.status === Status.EXPIRED)
    content = <ClosedView kind={ClosedKind.EXPIRED} booking={booking} />;

  return <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">{content}</div>;
}
