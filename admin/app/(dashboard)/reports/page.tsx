'use client';

import { Suspense } from 'react';
import { ReportsScreen } from '@/features/reports/reports-screen';

export default function ReportsPage() {
  return (
    <Suspense>
      <ReportsScreen />
    </Suspense>
  );
}
