'use client';

import { Suspense } from 'react';
import { Overview } from '@/features/overview/overview';

export default function OverviewPage() {
  return (
    <Suspense>
      <Overview />
    </Suspense>
  );
}
