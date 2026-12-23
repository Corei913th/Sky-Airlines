import { Link } from '@/i18n/navigation';
import type { ReactNode } from 'react';

type AuthLinkProps = { href: string; children: ReactNode };

export function AuthLink({ href, children }: Readonly<AuthLinkProps>) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center rounded-lg px-2 text-base font-semibold text-primary underline-offset-4 hover:underline active:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      {children}
    </Link>
  );
}
