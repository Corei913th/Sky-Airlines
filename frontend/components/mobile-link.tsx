'use client';

import { Link } from '@/i18n/navigation';

interface MobileLinkProps {
  href: string;
  label: string;
  onClick?: () => void;
}

export function MobileLink({ href, label, onClick }: Readonly<MobileLinkProps>) {
  return (
    <Link href={href} className="text-foreground transition hover:text-primary" onClick={onClick}>
      {label}
    </Link>
  );
}
