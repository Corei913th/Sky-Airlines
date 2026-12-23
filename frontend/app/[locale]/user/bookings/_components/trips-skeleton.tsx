'use client';

import { useTranslations } from 'next-intl';
import { Skeleton } from '@/components/ui/skeleton';

const PLACEHOLDERS = ['first', 'second', 'third'];

export function TripsSkeleton() {
  const t = useTranslations('trips');
  return (
    <div role="status" aria-label={t('loading')} className="space-y-4">
      {PLACEHOLDERS.map((key) => (
        <Skeleton key={key} className="h-72 rounded-xl sm:h-56 md:h-44" />
      ))}
    </div>
  );
}
