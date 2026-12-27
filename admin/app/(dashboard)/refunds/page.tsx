'use client';

import { Suspense } from 'react';
import { RefundsListing } from '@/features/refunds/refunds-listing';

export default function RefundsPage() {
  return (
    <Suspense>
      <RefundsListing />
    </Suspense>
  );
}
