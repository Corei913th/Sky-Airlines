'use client';

import { Suspense } from 'react';
import { Overview } from './overview';

export default function OverviewPage() {
  return (
    <Suspense>
      <Overview />
    </Suspense>
  );
}
