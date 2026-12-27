'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { ACCOUNT_LINKS } from '@/components/account-links';
import { FooterColumn, type FooterLink } from '@/components/layout/footer-column';
import { Logo } from '@/components/layout/logo';
import { useAuthContext } from '@/providers/auth-provider';
import { APP_NAME } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

const LEGAL = ['terms', 'privacy', 'notice', 'cookies'] as const;

export function Footer() {
  const pathname = usePathname();
  const t = useTranslations('footer');
  const nav = useTranslations('nav');
  const { isConnected, isLoadingProfile } = useAuthContext();
  // Sign-in pages stay focused on their form.
  if (pathname.startsWith('/auth') || pathname === ROUTES.setPassword) return null;

  const travelLinks: FooterLink[] = [
    { href: ROUTES.flights, label: t('search') },
    { href: `${ROUTES.home}#destinations`, label: nav('destinations') },
    { href: `${ROUTES.home}#how-it-works`, label: nav('howItWorks') },
  ];
  // While the session is being read, no sign-in link is shown to a user who may be signed in.
  const signedOut = !isConnected && !isLoadingProfile;
  const signedOutLinks: FooterLink[] = [
    { href: ROUTES.login, label: t('login') },
    { href: ROUTES.signup, label: t('signup') },
  ];
  const signedInLinks = ACCOUNT_LINKS.map(({ href, label }) => ({ href, label: nav(label) }));
  const accountLinks = isConnected ? signedInLinks : signedOut ? signedOutLinks : [];
  const helpLinks: FooterLink[] = [{ href: `${ROUTES.home}#faq`, label: t('faq') }];
  if (signedOut) helpLinks.push({ href: ROUTES.forgotPassword, label: t('forgotPassword') });

  const legalLinks: FooterLink[] = LEGAL.map((name) => ({
    href: ROUTES.legal[name],
    label: t(name),
  }));

  return (
    <footer className="w-full bg-[#0b1b3a] pb-[env(safe-area-inset-bottom)] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <p className="flex items-center gap-2.5 self-start font-heading text-2xl font-bold text-white">
            <span className="size-10 shrink-0">
              <Logo inverted />
            </span>
            {APP_NAME}
          </p>
          <FooterColumn title={t('travel')} links={travelLinks} />
          <FooterColumn title={t('help')} links={helpLinks} />
          <FooterColumn title={t('legal')} links={legalLinks} />
          {accountLinks.length > 0 && <FooterColumn title={t('account')} links={accountLinks} />}
        </div>
        <p className="mt-8 border-t border-white/15 pt-6 text-sm text-slate-300">
          © {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>
    </footer>
  );
}
