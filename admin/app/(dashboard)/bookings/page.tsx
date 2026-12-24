'use client';

import { Suspense } from 'react';
import { BookingsList } from './bookings-list';

export default function BookingsPage() {
  return (
    <Suspense>
      <BookingsList />
    </Suspense>
  );
}
