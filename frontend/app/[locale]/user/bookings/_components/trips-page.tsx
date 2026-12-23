'use client';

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
  const { isConnected, isLoadingProfile } = useAuthContext();

  useEffect(() => {
    if (!isLoadingProfile && !isConnected) router.replace(LOGIN_THEN_TRIPS);
  }, [isLoadingProfile, isConnected, router]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        title="Mes voyages"
        description="Retrouvez vos réservations, payez-les avant l’expiration du tarif et téléchargez vos billets."
      />
      {isConnected ? <TripsTabs /> : <TripsSkeleton />}
    </div>
  );
}
