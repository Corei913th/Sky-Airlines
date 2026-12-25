import type { Icons } from '@/components/icons';
import { ROUTES } from '@/config/routes';

export const NAV_ITEMS = [
  { name: 'overview', url: ROUTES.overview, icon: 'dashboard', shortcut: ['g', 'o'] },
  { name: 'todo', url: ROUTES.todo, icon: 'alertCircle', shortcut: ['g', 't'] },
  { name: 'bookings', url: ROUTES.bookings, icon: 'product', shortcut: ['g', 'b'] },
  { name: 'payments', url: ROUTES.payments, icon: 'creditCard', shortcut: ['g', 'p'] },
  { name: 'customers', url: ROUTES.customers, icon: 'teams', shortcut: ['g', 'c'] },
] as const satisfies ReadonlyArray<{
  name: string;
  url: string;
  icon: keyof typeof Icons;
  shortcut: [string, string];
}>;
