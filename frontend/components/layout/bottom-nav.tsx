'use client';

import { useTranslations } from 'next-intl';
import { Home, LogIn, Plane, Search, User } from 'lucide-react';
import { activeAccountHref } from '@/components/layout/active-account-href';
import { ROUTES } from '@/constants/routes';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { useAuthContext } from '@/providers/auth-provider';

// The pages one browses between. The booking steps keep the bottom of the screen for their own action.
const PAGES: readonly string[] = [
  ROUTES.home,
  ROUTES.flights,
  ROUTES.bookings,
  ROUTES.profile,
  ROUTES.profileTravellers,
];

export function BottomNav() {
  const pathname = usePathname();
  const nav = useTranslations('nav');
  const header = useTranslations('header');
  const { isConnected, isLoadingProfile } = useAuthContext();
  if (!PAGES.includes(pathname)) return null;

  const account = isConnected
    ? [
        { href: ROUTES.bookings, label: nav('trips'), icon: Plane },
        { href: ROUTES.profile, label: nav('account'), icon: User },
      ]
    : isLoadingProfile
      ? []
      : [{ href: ROUTES.login, label: header('login'), icon: LogIn }];
  const items = [
    { href: ROUTES.home, label: nav('home'), icon: Home },
    { href: ROUTES.flights, label: nav('flights'), icon: Search },
    ...account,
  ];
  const active = activeAccountHref(pathname) ?? pathname;

  return (
    <>
      {/* Keeps the end of the page above the bar. */}
      <div aria-hidden className="h-16 xl:hidden" />
      <nav
        data-bottom-nav
        aria-label={header('navigation')}
        className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur xl:hidden"
      >
        {items.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={active === href ? 'page' : undefined}
            className={cn(
              'flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors outline-none active:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset',
              active === href ? 'font-semibold text-primary' : 'text-muted-foreground',
            )}
          >
            <Icon aria-hidden className="size-6" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
