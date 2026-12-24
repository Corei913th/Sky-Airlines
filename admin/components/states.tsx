'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function Loading() {
  return (
    <div className="space-y-3" aria-busy="true">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-2/3" />
    </div>
  );
}

export function Failed({ onRetry }: Readonly<{ onRetry: () => void }>) {
  const t = useTranslations('common');
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border p-6">
      <p>{t('error')}</p>
      <Button variant="outline" onClick={onRetry}>
        {t('retry')}
      </Button>
    </div>
  );
}

export function Empty({ text }: Readonly<{ text: string }>) {
  return <p className="rounded-xl border p-6 text-muted-foreground">{text}</p>;
}
