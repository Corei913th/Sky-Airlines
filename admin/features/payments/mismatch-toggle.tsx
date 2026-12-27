'use client';

import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useMismatch } from './use-mismatch';

export function MismatchToggle() {
  const t = useTranslations('payments');
  const [{ mismatch }, setUrl] = useMismatch();

  return (
    <Button
      variant={mismatch ? 'destructive' : 'outline'}
      className="mb-4 self-start"
      aria-pressed={Boolean(mismatch)}
      onClick={() => setUrl({ mismatch: mismatch ? null : true, page: null })}
    >
      <Icons.warning />
      {t('mismatch')}
    </Button>
  );
}
