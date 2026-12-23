'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useRouter } from '@/i18n/navigation';
import { PageHeader } from '@/components/page-header';
import { ROUTES } from '@/constants/routes';
import { useAuthContext } from '@/providers/auth-provider';
import { TripsSkeleton } from './trips-skeleton';
import { TripsTabs } from './trips-tabs';

const LOGIN_THEN_TRIPS = `${ROUTES.login}?next=${encodeURIComponent(ROUTES.bookings)}`;

export function TripsPage() {
  const router = useRouter();
  const t = useTranslations('trips');
  const { isConnected, isLoadingProfile } = useAuthContext();

  useEffect(() => {
    if (!isLoadingProfile && !isConnected) router.replace(LOGIN_THEN_TRIPS);
  }, [isLoadingProfile, isConnected, router]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader title={t('title')} description={t('description')} />
      {isConnected ? <TripsTabs /> : <TripsSkeleton />}
    </div>
  );
}
