'use client';

import { Link } from '@/i18n/navigation';
import { usePathname } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import type { NAV_LINKS } from '@/components/layout/nav-links';

// "#section" links live on the home page only; the others are routes.
export function isActiveLink(href: string, pathname: string, activeSection: string) {
  return href.startsWith('#')
    ? pathname === '/' && activeSection === href.slice(1)
    : pathname.startsWith(href);
}

interface Props {
  navLinks: typeof NAV_LINKS;
  activeSection: string;
  className?: string;
  onNavigate?: (href: string) => void;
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
            onClick={(e) => {
              if (onNavigate && link.href.startsWith('#')) {
                e.preventDefault();
                onNavigate(link.href);
              }
            }}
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
