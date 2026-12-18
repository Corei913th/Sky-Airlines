import Link from 'next/link';
import { Ban, SearchX, TimerOff } from 'lucide-react';
import type { Booking } from '@sky-airlines/contracts';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import type { ApiError } from '@/lib/api-error';
import { expiredSearchUrl } from '../_lib/expired-search-url';

type ClosedViewProps = {
  kind: 'NOT_FOUND' | 'EXPIRED' | 'RATE_EXPIRED' | 'CANCELLED';
  booking?: Booking;
  error?: unknown;
  onRetry?: () => void;
};

const NOT_FOUND = 404;

function cancelledOn(booking?: Booking) {
  if (!booking?.cancelledAt) return 'Réservation annulée';
  const day = new Date(booking.cancelledAt).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
  });
  return `Réservation annulée le ${day}`;
}

export function ClosedView({ kind, booking, error, onRetry }: Readonly<ClosedViewProps>) {
  if (kind === 'NOT_FOUND') {
    const missing = (error as ApiError | undefined)?.status === NOT_FOUND;
    return (
      <EmptyState
        icon={SearchX}
        title={
          missing
            ? 'Cette réservation est introuvable'
            : 'Nous n’avons pas pu charger cette réservation'
        }
        description={
          missing
            ? 'Elle n’existe pas ou n’est pas dans votre compte.'
            : 'Vérifiez votre connexion, puis réessayez.'
        }
      >
        {!missing && (
          <Button className="min-h-11" onClick={onRetry}>
            Réessayer
          </Button>
        )}
        <Button
          className="min-h-11"
          variant={missing ? 'default' : 'outline'}
          nativeButton={false}
          render={<Link href={ROUTES.bookings} />}
        >
          Voir mes voyages
        </Button>
      </EmptyState>
    );
  }

  if (kind === 'CANCELLED') {
    return (
      <EmptyState
        icon={Ban}
        title={cancelledOn(booking)}
        description="Aucun paiement ne sera demandé."
      >
        <Button className="min-h-11" nativeButton={false} render={<Link href={ROUTES.flights} />}>
          Rechercher un vol
        </Button>
      </EmptyState>
    );
  }

  const rate = kind === 'RATE_EXPIRED';
  return (
    <EmptyState
      icon={TimerOff}
      title={rate ? 'Ce tarif a expiré' : 'Cette réservation a expiré'}
      description="Les tarifs changent vite. Relancez la recherche."
    >
      <Button
        className="min-h-11"
        nativeButton={false}
        render={<Link href={booking ? expiredSearchUrl(booking) : ROUTES.flights} />}
      >
        Rechercher à nouveau
      </Button>
    </EmptyState>
  );
}
