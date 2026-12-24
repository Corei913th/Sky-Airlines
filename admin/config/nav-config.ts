import type { Icons } from '@/components/icons';

export const NAV_ITEMS = [
  { name: 'overview', url: '/', icon: 'dashboard', shortcut: ['g', 'o'] },
  { name: 'todo', url: '/todo', icon: 'alertCircle', shortcut: ['g', 't'] },
  { name: 'bookings', url: '/bookings', icon: 'product', shortcut: ['g', 'b'] },
  { name: 'users', url: '/users', icon: 'teams', shortcut: ['g', 'u'] },
] as const satisfies ReadonlyArray<{
  name: string;
  url: string;
  icon: keyof typeof Icons;
  shortcut: [string, string];
}>;
