import { Suspense } from 'react';
import { ResumeBookingBanner } from '@/components/resume-booking/resume-booking-banner';
import { FlightSearchPage } from './_components/flight-search-page';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('flights');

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
