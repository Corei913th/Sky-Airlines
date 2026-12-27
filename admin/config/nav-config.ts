import type { Icons } from '@/components/icons';
import { ROUTES } from '@/config/routes';

type NavItem = {
  name: string;
  url: string;
  icon: keyof typeof Icons;
  shortcut: [string, string];
};

export const NAV_GROUPS = [
  {
    label: 'general',
    items: [
      { name: 'overview', url: ROUTES.overview, icon: 'dashboard', shortcut: ['g', 'o'] },
      { name: 'reports', url: ROUTES.reports, icon: 'trendingUp', shortcut: ['g', 'a'] },
      {
        name: 'notifications',
        url: ROUTES.notifications,
        icon: 'notification',
        shortcut: ['g', 'n'],
      },
      { name: 'todo', url: ROUTES.todo, icon: 'alertCircle', shortcut: ['g', 't'] },
    ],
  },
  {
    label: 'travel',
    items: [
      { name: 'bookings', url: ROUTES.bookings, icon: 'product', shortcut: ['g', 'b'] },
      { name: 'customers', url: ROUTES.customers, icon: 'teams', shortcut: ['g', 'c'] },
    ],
  },
  {
    label: 'finance',
    items: [
      { name: 'payments', url: ROUTES.payments, icon: 'creditCard', shortcut: ['g', 'p'] },
      { name: 'refunds', url: ROUTES.refunds, icon: 'circleX', shortcut: ['g', 'r'] },
    ],
  },
  {
    label: 'system',
    items: [{ name: 'journal', url: ROUTES.journal, icon: 'clock', shortcut: ['g', 'j'] }],
  },
] as const satisfies ReadonlyArray<{ label: string; items: readonly NavItem[] }>;

export const NAV_ITEMS = NAV_GROUPS.flatMap((group) => [...group.items]);
