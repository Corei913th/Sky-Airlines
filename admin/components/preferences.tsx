'use client';

import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Preferences() {
  const t = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const switchLanguage = () => {
    document.cookie = `locale=${locale === 'fr' ? 'en' : 'fr'}; path=/; max-age=31536000`;
    router.refresh();
  };

  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="sm" onClick={switchLanguage}>
        {t('language')}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t('theme')}
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      >
        <Sun className="hidden dark:block" />
        <Moon className="dark:hidden" />
      </Button>
    </div>
  );
}
