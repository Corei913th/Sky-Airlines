import { Suspense } from 'react';
import { ResumeBookingBanner } from '@/components/resume-booking/resume-booking-banner';
import { FlightSearchPage } from './_components/flight-search-page';

export default function FlightsPage() {
  return (
    <>
      <ResumeBookingBanner />
      <Suspense>
        <FlightSearchPage />
      </Suspense>
    </>
  );
}
