'use client';

import { type AdminBookingDetail, BookingStatus } from '@sky-airlines/contracts';
import { Failed, Loading } from '@/components/states';
import { useBookingMoney } from '@/hooks/queries/bookings/use-booking-money';
import { CancellationCard } from './cancellation-card';
import { RefundCard } from './refund-card';

export function MoneyActions({ booking }: Readonly<{ booking: AdminBookingDetail }>) {
  const { data, isError, refetch } = useBookingMoney(booking.id);

  if (isError) return <Failed onRetry={refetch} />;
  if (!data) return <Loading />;
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      {(booking.status === BookingStatus.CONFIRMED || data.cancellation) && (
        <CancellationCard booking={booking} cancellation={data.cancellation} />
      )}
      <RefundCard bookingId={booking.id} status={booking.status} data={data} />
    </div>
  );
}
