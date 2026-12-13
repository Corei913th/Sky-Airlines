'use client';

import Link from 'next/link';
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
  const login = `${ROUTES.login}?next=${encodeURIComponent(ROUTES.offer(offer.id))}`;

  return (
    <aside className="space-y-4 rounded-xl border bg-card p-4 lg:sticky lg:top-24">
      <div>
        <p className="text-sm text-muted-foreground">Total pour tous les voyageurs</p>
        <p className="text-3xl font-bold">{formatMoney(offer.total)}</p>
        <p className="text-xs text-muted-foreground">
          Frais inclus · tarif valable jusqu’à {until}
        </p>
      </div>
      {isConnected ? (
        // Traveller entry is the next slice: say so rather than lead to a missing page.
        <Button className="w-full" disabled>
          Saisie des voyageurs bientôt disponible
        </Button>
      ) : (
        <Button className="w-full" nativeButton={false} render={<Link href={login} />}>
          Se connecter pour continuer
        </Button>
      )}
    </aside>
  );
}
