'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { usePathname } from '@/i18n/navigation';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

const ENTRIES = [
  { href: ROUTES.profile, label: 'title' },
  { href: ROUTES.profileTravellers, label: 'travellersTitle' },
] as const;

export function ProfileNav() {
  const pathname = usePathname();
  const t = useTranslations('profile');

  return (
    <nav
      aria-label={t('nav')}
      className="grid grid-cols-2 gap-1 rounded-xl border bg-muted p-1 md:grid-cols-1 md:border-0 md:bg-transparent md:p-0"
    >
      {ENTRIES.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex min-h-11 items-center justify-center rounded-lg px-3 text-center text-sm font-medium transition-all outline-none active:scale-[0.98] focus-visible:ring-3 focus-visible:ring-ring/50 md:justify-start md:text-left',
              active
                ? 'bg-background font-semibold text-primary shadow-sm md:bg-primary/10 md:shadow-none'
                : 'text-foreground hover:bg-background/60 md:hover:bg-muted',
            )}
          >
            {t(label)}
          </Link>
        );
      })}
    </nav>
  );
}
