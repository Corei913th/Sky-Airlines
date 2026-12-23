'use client';

import { useTranslations } from 'next-intl';
import { Skeleton } from '@/components/ui/skeleton';

export function ProfileSkeleton() {
  const t = useTranslations('common');
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6" role="status" aria-label={t('loading')}>
      <div className="mb-6 space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-5 w-80 max-w-full" />
      </div>
      <div className="grid gap-6 md:grid-cols-[14rem_1fr]">
        <Skeleton className="h-24 md:h-28" />
        <div className="space-y-6">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    </div>
  );
}
