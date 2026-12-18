import Link from 'next/link';
import { Logo } from '@/components/layout/logo';
import { APP_NAME } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

export function HeaderBrand() {
  return (
    <Link
      href={ROUTES.home}
      className="flex min-h-11 items-center gap-2 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none xl:gap-3"
    >
      <div className="h-14 w-14 xl:h-20 xl:w-20">
        <Logo />
      </div>
      <span className="text-xl font-bold text-primary">{APP_NAME}</span>
    </Link>
  );
}
