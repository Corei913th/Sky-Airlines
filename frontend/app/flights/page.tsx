import { Suspense } from 'react';
import { FlightSearchPage } from './_components/flight-search-page';

export default function FlightsPage() {
  return (
    <Suspense>
      <FlightSearchPage />
    </Suspense>
  );
}
