'use client';

import Link from 'next/link';
import type { NavLinkItem } from '@/hooks/use-active-section';

interface Props {
  navLinks: NavLinkItem[];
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
  return (
    <div className={className}>
      {navLinks.map((link) => {
        const isActive =
          activeSection === link.href.replace('#', '') ||
          (link.href === '#' && activeSection === '');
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
            {link.name}
            {isActive && (
              <div className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />
            )}
          </Link>
        );
      })}
    </div>
  );
}
