'use client';

import { useParams } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { Failed, Loading } from '@/components/states';
import { BackButton } from '@/features/bookings/detail/back-button';
import { BookingSheet } from '@/features/bookings/detail/booking-sheet';
import { useBooking } from '@/hooks/queries/bookings/use-booking';

export default function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isError, refetch } = useBooking(id);

  return (
    <PageContainer>
      <div className="space-y-4">
        <BackButton />
        {isError && <Failed onRetry={refetch} />}
        {!data && !isError && <Loading />}
        {data && <BookingSheet booking={data} />}
      </div>
    </PageContainer>
  );
}
