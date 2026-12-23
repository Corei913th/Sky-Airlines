'use client';

import { useTranslations } from 'next-intl';
import { Plus, Users } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';

export function TravellersEmpty({ onAdd }: Readonly<{ onAdd: () => void }>) {
  const t = useTranslations('profile');
  return (
    <EmptyState icon={Users} title={t('empty')} description={t('emptyText')}>
      <Button className="h-12 w-full text-base font-bold sm:w-auto" onClick={onAdd}>
        <Plus aria-hidden className="size-5" />
        {t('addTitle')}
      </Button>
    </EmptyState>
  );
}
