'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { useRouter, usePathname } from '@/i18n/navigation';
import { Menu } from 'lucide-react';
import { NavLinksList } from '@/components/nav-link-list';
import { useActiveSection } from '@/hooks/use-active-section';
import { cn } from '@/lib/utils';
import { HeaderBrand } from '@/components/layout/header-brand';
import { HeaderActions } from '@/components/layout/header-actions';
import { MobileMenu } from '@/components/layout/mobile-menu';
import { ModeToggle } from '@/components/mode-toggle';
import { LanguageSwitch } from '@/components/language-switch';
import { NAV_LINKS } from '@/components/layout/nav-links';
import { useNavbarShadow } from '@/components/layout/use-navbar-shadow';
import { useAuthContext } from '@/providers/auth-provider';
import { ROUTES } from '@/constants/routes';

const ON_BRAND_STYLES =
  'bg-[#0b1b3a] text-white [&_a:not(.bg-white)]:text-white [&_a.text-primary]:bg-white/20 [&_a>div.rounded-full]:bg-white [&_a>span]:text-white [&_a:not(.bg-white):hover]:bg-white/10 [&_button:not(.bg-white):hover]:bg-white/10 [&_button:not(.bg-white):hover]:text-white [&_button[aria-expanded=true]]:bg-white/10 [&_span.text-foreground]:text-white [&_svg.text-foreground]:text-white';

export function Header() {
  const t = useTranslations('header');
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { logout } = useAuthContext();
  const activeSection = useActiveSection(NAV_LINKS);
  const navbarRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useNavbarShadow(navbarRef, sentinelRef);

  const handleLogout = async () => {
    await logout();
    router.push(ROUTES.home);
    setMenuOpen(false);
  };

  // The search band of the flights page starts at the very top: the header wears its colour.
  const onBrand = pathname === ROUTES.flights;

  return (
    <>
      <nav
        ref={navbarRef}
        className={cn(
          'nav-bar sticky top-0 z-50 w-full border-b border-border/60 backdrop-blur-0 transition-all duration-200 ease-in-out motion-reduce:transition-none xl:border-none',
          onBrand ? ON_BRAND_STYLES : 'bg-background',
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between xl:h-20">
            <HeaderBrand onBrand={onBrand} />

            <div className="hidden items-center gap-1 whitespace-nowrap xl:flex">
              <NavLinksList
                navLinks={NAV_LINKS}
                activeSection={activeSection}
                className="flex gap-1"
                linkClassName="relative px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:text-primary"
                activeLinkClassName="bg-primary/10 text-primary"
              />
            </div>

            <HeaderActions onBrand={onBrand} onLogout={handleLogout} />

            <div className="flex items-center xl:hidden">
              {/* From lg up, HeaderActions already shows both. */}
              <div className="flex lg:hidden">
                <LanguageSwitch />
                <ModeToggle />
              </div>
              <button
                onClick={() => setMenuOpen(true)}
                className="flex size-11 items-center justify-center rounded-lg transition-colors hover:bg-accent active:scale-95 active:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:active:scale-100"
                aria-label={t('openMenu')}
                aria-expanded={menuOpen}
              >
                <Menu className="size-7 text-foreground" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div
        ref={sentinelRef}
        aria-hidden="true"
        className={cn('h-px w-full', onBrand && 'bg-[#0b1b3a]')}
      />

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} onLogout={handleLogout} />
    </>
  );
}
