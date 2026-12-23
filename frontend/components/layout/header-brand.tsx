import { Link } from '@/i18n/navigation';
import { Logo } from '@/components/layout/logo';
import { APP_NAME } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

export function HeaderBrand({ onBrand = false }: Readonly<{ onBrand?: boolean }>) {
  return (
    <Link
      href={ROUTES.home}
      className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="size-10 shrink-0">
        <Logo inverted={onBrand} />
      </div>
      <span className="font-heading text-xl font-bold whitespace-nowrap tracking-tight text-primary">
        {APP_NAME}
      </span>
    </Link>
  );
}
