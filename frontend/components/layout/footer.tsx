import Link from 'next/link';
import { BellRing, MailCheck, Smartphone, Wallet } from 'lucide-react';
import { APP_NAME } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

const STRIP = [
  { icon: Wallet, label: 'Prix en FCFA' },
  { icon: Smartphone, label: 'Mobile Money ou carte' },
  { icon: MailCheck, label: 'Billet par e-mail' },
  { icon: BellRing, label: 'Rappels de départ' },
] as const;

const COLUMNS = [
  {
    title: 'Voyager',
    links: [
      { href: ROUTES.flights, label: 'Rechercher un vol' },
      { href: `${ROUTES.home}#destinations`, label: 'Destinations' },
      { href: `${ROUTES.home}#how-it-works`, label: 'Comment ça marche' },
    ],
  },
  {
    title: 'Aide',
    links: [
      { href: `${ROUTES.home}#faq`, label: 'Questions fréquentes' },
      { href: ROUTES.forgotPassword, label: 'Mot de passe oublié' },
    ],
  },
  {
    title: 'Mon compte',
    links: [
      { href: ROUTES.login, label: 'Connexion' },
      { href: ROUTES.signup, label: 'Créer un compte' },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="w-full bg-[#0b1b3a] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-2 gap-4 border-b border-white/15 pb-8 lg:grid-cols-4">
          {STRIP.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3 text-sm font-medium text-white">
              <Icon aria-hidden className="h-6 w-6 shrink-0" />
              {label}
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-8 py-8 md:grid-cols-4">
          <p className="font-heading text-xl font-bold text-white">{APP_NAME}</p>
          {COLUMNS.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="mb-3 font-bold text-white">{title}</h2>
              <ul className="space-y-2 text-sm">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="transition-colors hover:text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>
    </footer>
  );
}
