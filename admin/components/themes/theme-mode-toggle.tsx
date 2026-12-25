'use client';

import { Icons } from '@/components/icons';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Kbd } from '@/components/ui/kbd';
import { startThemeTransition } from '@/lib/theme-transition';
import { ThemeMode } from './theme-mode';

const TOGGLE_KEY = 'd';

export function ThemeModeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const t = useTranslations('shell');

  const handleThemeToggle = React.useCallback(
    (e?: React.MouseEvent) => {
      const newMode = resolvedTheme === ThemeMode.DARK ? ThemeMode.LIGHT : ThemeMode.DARK;
      // Circular reveal from the click point (falls back to center for the
      // keyboard shortcut, which passes no event).
      startThemeTransition(() => setTheme(newMode), e);
    },
    [resolvedTheme, setTheme],
  );

  // Cmd/Ctrl+Shift+D toggles the theme; kbar separately handles the 'D D' sequence
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== TOGGLE_KEY || !e.shiftKey || !(e.metaKey || e.ctrlKey)) return;
      const target = e.target as HTMLElement | null;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      handleThemeToggle();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleThemeToggle]);

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="group/toggle text-muted-foreground hover:text-foreground"
            onClick={handleThemeToggle}
          />
        }
      >
        <Icons.brightness />
        <span className="sr-only">{t('toggleDark')}</span>
      </TooltipTrigger>
      <TooltipContent>
        {t('toggleDark')} <Kbd>⌘⇧D</Kbd> <Kbd>D D</Kbd>
      </TooltipContent>
    </Tooltip>
  );
}
