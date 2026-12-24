'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { isAxiosError } from 'axios';
import { useTranslations } from 'next-intl';
import { NotFoundScreen } from '@/components/not-found-screen';
import PageContainer from '@/components/layout/page-container';
import { Failed, Loading } from '@/components/states';
import { BackButton } from '@/features/bookings/detail/back-button';
import { BookingSheet } from '@/features/bookings/detail/booking-sheet';
import { useBooking } from '@/hooks/queries/bookings/use-booking';

export default function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations('errors');
  const { data, error, isError, refetch } = useBooking(id);
  const missing = isAxiosError(error) && error.response?.status === 404;

  return (
    <PageContainer>
      <div className="space-y-4">
        <BackButton />
        {missing && <NotFoundScreen text={t('noBooking')} />}
        {isError && !missing && <Failed onRetry={refetch} />}
        {!data && !isError && <Loading />}
        {data && (
          <Suspense>
            <BookingSheet booking={data} />
          </Suspense>
        )}
      </div>
    </PageContainer>
  );
}
