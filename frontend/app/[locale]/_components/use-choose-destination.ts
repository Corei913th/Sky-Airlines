'use client';

import { useTranslations } from 'next-intl';
import { useToast } from '@/hooks/use-toast';
import { useSearchDestination } from './search-destination-provider';

export function useChooseDestination() {
  const [, setDestination] = useSearchDestination();
  const toast = useToast();
  const t = useTranslations('home.destinations');

  return (code: string, city: string) => {
    setDestination({ code, label: `${city} (${code})` });
    toast.success(t('added', { city }));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('search')?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'center',
    });
  };
}
