'use client';

import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Locale } from '@sky-airlines/contracts';

export function LanguageSwitch() {
  const t = useTranslations('shell');
  const locale = useLocale();
  const router = useRouter();

  const toggle = () => {
    document.cookie = `locale=${locale === Locale.FR ? Locale.EN : Locale.FR}; path=/; max-age=31536000`;
    router.refresh();
  };

  return (
    <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={toggle}>
      {t('language')}
    </Button>
  );
}
