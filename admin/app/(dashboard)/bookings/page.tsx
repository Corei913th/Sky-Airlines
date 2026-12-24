'use client';

import { Suspense } from 'react';
import { BookingsListing } from '@/features/bookings/bookings-listing';

export default function BookingsPage() {
  return (
    <Suspense>
      <BookingsListing />
    </Suspense>
  );
}
