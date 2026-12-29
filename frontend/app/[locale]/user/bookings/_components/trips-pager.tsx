'use client';

import { useTranslations } from 'next-intl';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

type TripsPagerProps = Readonly<{ page: number; pages: number; onChange: (page: number) => void }>;

export function TripsPager({ page, pages, onChange }: TripsPagerProps) {
  const t = useTranslations('trips.pager');
  return (
    <nav aria-label={t('label')} className="flex items-center justify-between gap-3 pt-4">
      <Button
        variant="outline"
        className="h-11 px-4"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft aria-hidden className="size-4" />
        {t('previous')}
      </Button>
      <p className="text-sm font-medium tabular-nums">{t('position', { page, pages })}</p>
      <Button
        variant="outline"
        className="h-11 px-4"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        {t('next')}
        <ChevronRight aria-hidden className="size-4" />
      </Button>
    </nav>
  );
}
