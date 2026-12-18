'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
    <div className="mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="text-2xl font-bold">Mes voyages</h1>
      {isConnected ? <TripsTabs /> : <TripsSkeleton />}
    </div>
  );
}
