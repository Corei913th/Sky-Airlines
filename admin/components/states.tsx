'use client';

import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function Loading() {
  return (
    <div className="space-y-3" aria-busy="true">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-[40vh] w-full rounded-xl" />
    </div>
  );
}

export function Failed({ onRetry }: Readonly<{ onRetry: () => void }>) {
  const t = useTranslations('common');
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border p-10">
      <Icons.alertCircle className="text-destructive size-8" />
      <p>{t('error')}</p>
      <Button variant="outline" onClick={onRetry}>
        {t('retry')}
      </Button>
    </div>
  );
}

export function Empty({ text }: Readonly<{ text: string }>) {
  return (
    <div className="text-muted-foreground flex flex-col items-center gap-3 rounded-xl border border-dashed p-10">
      <Icons.circleCheck className="size-8" />
      <p>{text}</p>
    </div>
  );
}
