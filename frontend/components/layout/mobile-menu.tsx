'use client';

import { useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { ACCOUNT_LINKS } from '@/components/account-links';
import { activeAccountHref } from '@/components/layout/active-account-href';
import { isActiveLink } from '@/components/nav-link-list';
import { MobileMenuTop } from '@/components/layout/mobile-menu-top';
import { MobileMenuFooter } from '@/components/layout/mobile-menu-footer';
import { MobileMenuRow } from '@/components/layout/mobile-menu-row';
import { MobileMenuUser } from '@/components/layout/mobile-menu-user';
import { NAV_LINKS } from '@/components/layout/nav-links';
import { useMenuDismiss } from '@/components/layout/use-menu-dismiss';
import { useActiveSection } from '@/hooks/use-active-section';
import { useAuthContext } from '@/providers/auth-provider';
import { cn } from '@/lib/utils';

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
  onLogout: () => void;
};

const SECTION_TITLE = 'px-4 pb-1 text-sm font-semibold text-muted-foreground';

export function MobileMenu({ open, onClose, onNavigate, onLogout }: Readonly<MobileMenuProps>) {
  const t = useTranslations('header');
  const nav = useTranslations('nav');
  const router = useRouter();
  const pathname = usePathname();
  const { isConnected, user } = useAuthContext();
  const activeSection = useActiveSection(NAV_LINKS);
  useMenuDismiss(open, onClose);

  const goTo = (href: string) => {
    router.push(href);
    onClose();
  };

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-60 bg-black/60 transition-opacity duration-300 motion-reduce:transition-none xl:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('menu')}
        className={cn(
          'fixed inset-y-0 right-0 z-70 flex h-dvh w-[88vw] max-w-sm flex-col bg-background shadow-2xl transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none xl:hidden',
          open ? 'visible translate-x-0' : 'invisible translate-x-full',
        )}
      >
        <MobileMenuTop onClose={onClose} />

        {isConnected && <MobileMenuUser email={user?.email ?? ''} />}

        <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 py-4">
          {isConnected && (
            <section aria-label={t('mySpace')} className="space-y-1">
              <h2 className={SECTION_TITLE}>{t('mySpace')}</h2>
              {ACCOUNT_LINKS.map(({ label, href, icon }) => (
                <MobileMenuRow
                  key={href}
                  label={nav(label)}
                  icon={icon}
                  active={href === activeAccountHref(pathname)}
                  onClick={() => goTo(href)}
                />
              ))}
            </section>
          )}
          <section aria-label={t('navigation')} className="space-y-1">
            {isConnected && <h2 className={SECTION_TITLE}>{t('navigate')}</h2>}
            {NAV_LINKS.map(({ name, href, icon }) => (
              <MobileMenuRow
                key={href}
                label={nav(name)}
                icon={icon}
                active={isActiveLink(href, pathname, activeSection)}
                onClick={() => onNavigate(href)}
              />
            ))}
          </section>
        </div>

        <MobileMenuFooter onGo={goTo} onLogout={onLogout} />
      </div>
    </>
  );
}
