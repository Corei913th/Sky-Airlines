import { Suspense } from 'react';
import { TripsPage } from './_components/trips-page';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('trips', { hidden: true });

export default function BookingsPage() {
  return (
    <Suspense>
      <TripsPage />
    </Suspense>
  );
}
