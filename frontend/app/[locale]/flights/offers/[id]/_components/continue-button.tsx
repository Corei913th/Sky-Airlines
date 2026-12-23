'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowRight, LogIn } from 'lucide-react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { useAuthContext } from '@/providers/auth-provider';
import { cn } from '@/lib/utils';

export function ContinueButton({
  offer,
  className,
}: Readonly<{ offer: FlightOffer; className?: string }>) {
  const { isConnected } = useAuthContext();
  const t = useTranslations('offer');
  const travellers = ROUTES.travellers(offer.id);
  const login = `${ROUTES.login}?next=${encodeURIComponent(travellers)}`;
  const style = cn(
    'h-auto min-h-12 text-base leading-tight font-bold whitespace-normal active:scale-[0.98] motion-reduce:active:scale-100',
    className,
  );

  return isConnected ? (
    <Button className={style} nativeButton={false} render={<Link href={travellers} />}>
      {t('continue')}
      <ArrowRight aria-hidden />
    </Button>
  ) : (
    <Button className={style} nativeButton={false} render={<Link href={login} />}>
      <LogIn aria-hidden />
      {t('signIn')}
    </Button>
  );
}
