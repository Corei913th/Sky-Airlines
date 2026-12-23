'use client';

import { usePathname } from '@/i18n/navigation';
import { ACCOUNT_LINKS } from '@/components/account-links';
import { FooterColumn, type FooterLink } from '@/components/layout/footer-column';
import { useAuthContext } from '@/providers/auth-provider';
import { APP_NAME } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

const TRAVEL_LINKS: FooterLink[] = [
  { href: ROUTES.flights, label: 'Rechercher un vol' },
  { href: `${ROUTES.home}#destinations`, label: 'Destinations' },
  { href: `${ROUTES.home}#how-it-works`, label: 'Comment ça marche' },
];
const HELP_LINKS: FooterLink[] = [{ href: `${ROUTES.home}#faq`, label: 'Questions fréquentes' }];
const FORGOT_PASSWORD_LINK: FooterLink = {
  href: ROUTES.forgotPassword,
  label: 'Mot de passe oublié',
};
const SIGNED_OUT_LINKS: FooterLink[] = [
  { href: ROUTES.login, label: 'Connexion' },
  { href: ROUTES.signup, label: 'Créer un compte' },
];
const SIGNED_IN_LINKS: FooterLink[] = ACCOUNT_LINKS.map(({ href, label }) => ({ href, label }));

export function Footer() {
  const pathname = usePathname();
  const { isConnected, isLoadingProfile } = useAuthContext();
  // Sign-in pages stay focused on their form.
  if (pathname.startsWith('/auth') || pathname === ROUTES.setPassword) return null;

  // While the session is being read, no sign-in link is shown to a user who may be signed in.
  const signedOut = !isConnected && !isLoadingProfile;
  const accountLinks = isConnected ? SIGNED_IN_LINKS : signedOut ? SIGNED_OUT_LINKS : [];
  const helpLinks = signedOut ? [...HELP_LINKS, FORGOT_PASSWORD_LINK] : HELP_LINKS;

  return (
    <footer className="w-full bg-[#0b1b3a] pb-[env(safe-area-inset-bottom)] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <p className="font-heading text-2xl font-bold text-white">{APP_NAME}</p>
          <FooterColumn title="Voyager" links={TRAVEL_LINKS} />
          <FooterColumn title="Aide" links={helpLinks} />
          {accountLinks.length > 0 && <FooterColumn title="Mon compte" links={accountLinks} />}
        </div>
        <p className="mt-8 border-t border-white/15 pt-6 text-sm text-slate-300">
          © {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>
    </footer>
  );
}
