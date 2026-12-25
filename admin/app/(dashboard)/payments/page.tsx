'use client';

import { Suspense } from 'react';
import { PaymentsListing } from '@/features/payments/payments-listing';

export default function PaymentsPage() {
  return (
    <Suspense>
      <PaymentsListing />
    </Suspense>
  );
}
