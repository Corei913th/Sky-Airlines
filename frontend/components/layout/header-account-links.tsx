import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { usePathname } from '@/i18n/navigation';
import { ACCOUNT_LINKS } from '@/components/account-links';
import { activeAccountHref } from '@/components/layout/active-account-href';
import { cn } from '@/lib/utils';

// The first two entries are always visible in the header; the avatar menu holds the others.
const VISIBLE_COUNT = 2;
export const VISIBLE_ACCOUNT_LINKS = ACCOUNT_LINKS.slice(0, VISIBLE_COUNT);
export const MENU_ACCOUNT_LINKS = ACCOUNT_LINKS.slice(VISIBLE_COUNT);

const LINK =
  'flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none';
const ACTIVE = 'bg-primary/10 font-semibold text-primary hover:bg-primary/15';

export function HeaderAccountLinks() {
  const activeHref = activeAccountHref(usePathname());
  const t = useTranslations('nav');
  const header = useTranslations('header');

  return (
    <nav aria-label={header('mySpace')} className="flex items-center gap-1">
      {VISIBLE_ACCOUNT_LINKS.map(({ label, href, icon: Icon }) => {
        const active = href === activeHref;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(LINK, active && ACTIVE)}
          >
            <Icon aria-hidden="true" className="size-4" />
            {t(label)}
          </Link>
        );
      })}
    </nav>
  );
}
