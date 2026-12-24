'use client';

import { useTranslations } from 'next-intl';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { startThemeTransition } from '@/lib/theme-transition';
import { cn } from '@/lib/utils';

const Theme = { LIGHT: 'light', DARK: 'dark' } as const;
type Theme = (typeof Theme)[keyof typeof Theme];

export function ModeToggle({ labelled = false }: Readonly<{ labelled?: boolean }>) {
  // `resolvedTheme` also answers when the theme still follows the system.
  const t = useTranslations('header');
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant={labelled ? 'outline' : 'ghost'}
      onClick={(event) =>
        startThemeTransition(
          () => setTheme(resolvedTheme === Theme.DARK ? Theme.LIGHT : Theme.DARK),
          event,
        )
      }
      className={cn(
        'active:bg-muted',
        labelled ? 'h-12 w-full justify-start gap-3 px-4 text-base font-semibold' : 'size-11',
      )}
    >
      <span className="relative flex size-5 shrink-0 items-center justify-center">
        <Sun className="size-5 rotate-0 scale-100 transition-all motion-reduce:transition-none dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute size-5 rotate-90 scale-0 transition-all motion-reduce:transition-none dark:rotate-0 dark:scale-100" />
      </span>
      <span className={cn(!labelled && 'sr-only')}>{t('theme')}</span>
    </Button>
  );
}
