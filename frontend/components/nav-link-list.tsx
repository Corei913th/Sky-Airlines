'use client';

import { Link } from '@/i18n/navigation';
import { usePathname } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import type { NAV_LINKS } from '@/components/layout/nav-links';
import { ROUTES } from '@/constants/routes';

// "/" and "/#section" are the home page: the scroll position says which one is shown.
export function isActiveLink(href: string, pathname: string, activeSection: string) {
  const [path, section = ''] = href.split('#');
  return path === ROUTES.home
    ? pathname === ROUTES.home && activeSection === section
    : pathname.startsWith(path);
}

interface Props {
  navLinks: typeof NAV_LINKS;
  activeSection: string;
  className?: string;
  onNavigate?: () => void;
  linkClassName?: string;
  activeLinkClassName?: string;
}

export function NavLinksList({
  navLinks,
  activeSection,
  className = '',
  onNavigate,
  linkClassName,
  activeLinkClassName,
}: Readonly<Props>) {
  const pathname = usePathname();
  const t = useTranslations('nav');

  return (
    <div className={className}>
      {navLinks.map((link) => {
        const isActive = isActiveLink(link.href, pathname, activeSection);
        const baseClass =
          linkClassName ||
          'font-medium transition-all duration-200 relative text-foreground hover:text-primary';
        const activeClass = activeLinkClassName || 'text-primary';

        return (
          <Link
            key={link.name}
            href={link.href}
            className={`${baseClass} ${isActive ? activeClass : ''}`}
            onClick={onNavigate}
          >
            {t(link.name)}
            {isActive && (
              <div className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />
            )}
          </Link>
        );
      })}
    </div>
  );
}
