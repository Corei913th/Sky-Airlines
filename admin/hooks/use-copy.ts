'use client';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

/** Puts a text on the clipboard and says whether it worked. */
export function useCopy() {
  const t = useTranslations('common');

  return (text: string) =>
    navigator.clipboard.writeText(text).then(
      () => toast.success(t('copied')),
      () => toast.error(t('actionFailed')),
    );
}
