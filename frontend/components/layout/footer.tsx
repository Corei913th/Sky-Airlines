import Link from 'next/link';
import { Logo } from '@/components/layout/logo';
import { APP_NAME } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

export function Footer() {
  return (
    <footer className="w-full border-t bg-background text-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:px-6 md:flex-row lg:px-8">
        <div className="flex items-center gap-3">
          <div className="h-14 w-14">
            <Logo />
          </div>
          <span className="font-bold text-primary">{APP_NAME}</span>
        </div>
        <nav className="flex gap-6 text-sm text-muted-foreground">
          <Link href={ROUTES.flights} className="hover:text-primary">
            Rechercher un vol
          </Link>
          <Link href={`${ROUTES.home}#how-it-works`} className="hover:text-primary">
            Comment ça marche
          </Link>
          <Link href={`${ROUTES.home}#contact`} className="hover:text-primary">
            Contact
          </Link>
        </nav>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>
    </footer>
  );
}
