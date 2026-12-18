'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { APP_NAME } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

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
  const pathname = usePathname();
  // Sign-in pages stay focused on their form.
  if (pathname.startsWith('/auth') || pathname === ROUTES.setPassword) return null;

  return (
    <footer className="w-full bg-[#0b1b3a] pb-[env(safe-area-inset-bottom)] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <p className="font-heading text-2xl font-bold text-white">{APP_NAME}</p>
          {COLUMNS.map(({ title, links }) => (
            <nav
              key={title}
              aria-label={title}
              className="border-t border-white/15 pt-6 sm:border-t-0 sm:pt-0"
            >
              <h2 className="mb-2 text-lg font-bold text-white">{title}</h2>
              <ul>
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="-mx-2 flex min-h-11 items-center rounded-lg px-2 text-base transition-colors hover:text-white active:bg-white/10 focus-visible:ring-3 focus-visible:ring-white/50 focus-visible:outline-none"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-8 border-t border-white/15 pt-6 text-sm text-slate-300">
          © {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>
    </footer>
  );
}
