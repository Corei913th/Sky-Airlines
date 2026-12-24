'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { usePathname, useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { Locale } from '@sky-airlines/contracts';

/** Same page, other language; the choice is remembered in a cookie. */
export function LanguageSwitch({ labelled = false }: Readonly<{ labelled?: boolean }>) {
  const t = useTranslations('header');
  const other = useLocale() === Locale.FR ? Locale.EN : Locale.FR;
  const pathname = usePathname();
  const router = useRouter();

  return (
    <Button
      variant={labelled ? 'outline' : 'ghost'}
      lang={other}
      aria-label={t('language')}
      // The query holds the search: it must survive the switch.
      onClick={() => router.replace(`${pathname}${window.location.search}`, { locale: other })}
      className={cn('font-bold active:bg-muted', labelled ? 'h-12 w-full text-base' : 'size-11')}
    >
      {labelled ? t('language') : other.toUpperCase()}
    </Button>
  );
}
