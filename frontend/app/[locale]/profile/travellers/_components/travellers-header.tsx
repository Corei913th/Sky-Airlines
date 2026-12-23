'use client';

import { useTranslations } from 'next-intl';
import type { Ref } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

type TravellersHeaderProps = Readonly<{
  headingRef: Ref<HTMLHeadingElement>;
  count: number;
  atLimit: boolean;
  limit: number;
  onAdd: () => void;
}>;

export function TravellersHeader({
  headingRef,
  count,
  atLimit,
  limit,
  onAdd,
}: TravellersHeaderProps) {
  const t = useTranslations('profile');
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
          {t('count', { count })}
        </h2>
      </div>
      <div className="space-y-2 sm:text-right">
        <Button
          className="h-12 w-full text-base font-bold sm:w-auto"
          disabled={atLimit}
          onClick={onAdd}
        >
          <Plus aria-hidden className="size-5" />
          {t('addTitle')}
        </Button>
        {atLimit && <p className="text-sm font-medium text-foreground">{t('limit', { limit })}</p>}
      </div>
    </div>
  );
}
