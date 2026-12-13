'use client';

import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

const TOAST_ID = 'network';

export function NetworkNotice() {
  const toast = useToast();

  useEffect(() => {
    const offline = () =>
      toast.warning('Vous êtes hors ligne. Vérifiez votre connexion internet.', {
        id: TOAST_ID,
        duration: Infinity,
      });
    const online = () => toast.success('Connexion rétablie.', { id: TOAST_ID, duration: 4000 });

    if (!navigator.onLine) offline();
    window.addEventListener('offline', offline);
    window.addEventListener('online', online);
    return () => {
      window.removeEventListener('offline', offline);
      window.removeEventListener('online', online);
    };
  }, [toast]);

  return null;
}
