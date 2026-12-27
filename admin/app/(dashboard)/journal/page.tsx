'use client';

import { Suspense } from 'react';
import { JournalListing } from '@/features/journal/journal-listing';

export default function JournalPage() {
  return (
    <Suspense>
      <JournalListing />
    </Suspense>
  );
}
