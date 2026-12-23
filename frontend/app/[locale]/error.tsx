'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { CloudOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusCard } from '@/components/status-card';
import { logger } from '@/lib/logger';
import { ROUTES } from '@/constants/routes';

export default function ErrorPage({ error, reset }: Readonly<{ error: Error; reset: () => void }>) {
  useEffect(() => {
    logger.error('Page crashed', error);
  }, [error]);
  const t = useTranslations('errorPage');
  const common = useTranslations('common');

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <StatusCard icon={CloudOff} title={t('title')} description={t('text')}>
        <Button onClick={reset}>{common('retry')}</Button>
        {/* A full reload: it also recovers when the app shell itself is what failed. */}
        <Button variant="ghost" onClick={() => window.location.assign(ROUTES.home)}>
          {common('backHome')}
        </Button>
      </StatusCard>
    </div>
  );
}
