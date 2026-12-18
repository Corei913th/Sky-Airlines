'use client';

import Link from 'next/link';
import { ArrowRight, LogIn, Tag, Timer, Users } from 'lucide-react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/format-money';
import { ROUTES } from '@/constants/routes';
import { useAuthContext } from '@/providers/auth-provider';

export function PricePanel({ offer }: Readonly<{ offer: FlightOffer }>) {
  const { isConnected } = useAuthContext();
  const until = new Date(offer.expiresAt).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const travellers = ROUTES.travellers(offer.id);
  const login = `${ROUTES.login}?next=${encodeURIComponent(travellers)}`;

  return (
    <aside className="space-y-4 rounded-xl border bg-card p-4 lg:sticky lg:top-24">
      <div>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users aria-hidden className="size-4" />
          Total pour tous les voyageurs
        </p>
        <p className="text-3xl font-bold">{formatMoney(offer.total)}</p>
        <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <Tag aria-hidden className="size-4" />
          Frais inclus
        </p>
        <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <Timer aria-hidden className="size-4" />
          Tarif valable jusqu’à {until}
        </p>
      </div>
      {isConnected ? (
        <Button className="h-11 w-full" nativeButton={false} render={<Link href={travellers} />}>
          Continuer
          <ArrowRight />
        </Button>
      ) : (
        <Button className="h-11 w-full" nativeButton={false} render={<Link href={login} />}>
          <LogIn />
          Se connecter pour continuer
        </Button>
      )}
    </aside>
  );
}
