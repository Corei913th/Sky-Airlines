'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

const TOAST_ID = 'network';

export function NetworkNotice() {
  const toast = useToast();
  const t = useTranslations('network');

  useEffect(() => {
    const offline = () =>
      toast.warning(t('offline'), {
        id: TOAST_ID,
        duration: Infinity,
      });
    const online = () => toast.success(t('online'), { id: TOAST_ID, duration: 4000 });

    if (!navigator.onLine) offline();
    window.addEventListener('offline', offline);
    window.addEventListener('online', online);
    return () => {
      window.removeEventListener('offline', offline);
      window.removeEventListener('online', online);
    };
  }, [toast, t]);

  return null;
}
