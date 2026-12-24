'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Button, buttonVariants } from '@/components/ui/button';

type ErrorScreenProps = Readonly<{ error: Error; reset: () => void }>;

/** What a screen that crashed shows: never the error itself, always a way out. */
export function ErrorScreen({ error, reset }: ErrorScreenProps) {
  const t = useTranslations('errors');

  useEffect(() => {
    // The only trace of a crash in the browser; the person only sees the message below.
    window.reportError(error);
  }, [error]);

  return (
    <div role="alert" className="flex flex-1 flex-col items-center justify-center gap-4 p-10">
      <Icons.warning className="text-destructive size-10" />
      <h1 className="text-xl font-semibold">{t('crash')}</h1>
      <p className="text-muted-foreground text-sm">{t('crashHint')}</p>
      <div className="flex gap-2">
        <Button onClick={reset}>{t('retry')}</Button>
        <Link href="/" className={buttonVariants({ variant: 'outline' })}>
          {t('home')}
        </Link>
      </div>
    </div>
  );
}
