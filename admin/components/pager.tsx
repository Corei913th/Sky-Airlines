'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

type PagerProps = Readonly<{
  page: number;
  total: number;
  pageSize: number;
  onPage: (page: number) => void;
}>;

export function Pager({ page, total, pageSize, onPage }: PagerProps) {
  const t = useTranslations('common');
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="flex items-center justify-end gap-3 text-sm">
      <span className="text-muted-foreground">{t('page', { page, pages })}</span>
      <Button variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        {t('previous')}
      </Button>
      <Button variant="outline" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        {t('next')}
      </Button>
    </div>
  );
}
