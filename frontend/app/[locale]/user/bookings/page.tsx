import { Suspense } from 'react';
import { TripsPage } from './_components/trips-page';

export default function BookingsPage() {
  return (
    <Suspense>
      <TripsPage />
    </Suspense>
  );
}
