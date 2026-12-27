'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import type { Icons } from '@/components/icons';
import { NAV_GROUPS } from '@/config/nav-config';

interface NavGroup {
  label: string;
  items: Array<{
    title: string;
    url: string;
    icon: keyof typeof Icons;
    shortcut: [string, string];
  }>;
}

/** The sidebar's and the command palette's links, in the current language. */
export function useNavGroups(): NavGroup[] {
  const t = useTranslations('nav');
  return useMemo(
    () =>
      NAV_GROUPS.map(({ label, items }) => ({
        label: t(label),
        items: items.map(({ name, url, icon, shortcut }) => ({
          title: t(name),
          url,
          icon,
          shortcut: [...shortcut] as [string, string],
        })),
      })),
    [t],
  );
}
