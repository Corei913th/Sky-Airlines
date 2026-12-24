'use client';

import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

export function LanguageSwitch() {
  const t = useTranslations('shell');
  const locale = useLocale();
  const router = useRouter();

  const toggle = () => {
    document.cookie = `locale=${locale === 'fr' ? 'en' : 'fr'}; path=/; max-age=31536000`;
    router.refresh();
  };

  return (
    <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={toggle}>
      {t('language')}
    </Button>
  );
}
