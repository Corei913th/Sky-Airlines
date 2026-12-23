import { Link } from '@/i18n/navigation';
import { ArrowRight, Ban, Search, SearchX, TimerOff } from 'lucide-react';
import type { Booking } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import type { ApiError } from '@/lib/api-error';
import { expiredSearchUrl } from '../_lib/expired-search-url';
import { OutcomeBlock } from './outcome-block';

const MAIN = 'h-12 text-base font-bold';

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
      <OutcomeBlock
        tone="red"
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
          <Button className={MAIN} onClick={onRetry}>
            Réessayer
          </Button>
        )}
        <Button
          className={MAIN}
          variant={missing ? 'default' : 'outline'}
          nativeButton={false}
          render={<Link href={ROUTES.bookings} />}
        >
          Voir mes voyages
          <ArrowRight aria-hidden className="size-5" />
        </Button>
      </OutcomeBlock>
    );
  }

  if (kind === 'CANCELLED') {
    return (
      <OutcomeBlock
        icon={Ban}
        title={cancelledOn(booking)}
        description="Aucun paiement ne sera demandé."
      >
        <Button className={MAIN} nativeButton={false} render={<Link href={ROUTES.flights} />}>
          Rechercher un vol
          <Search aria-hidden className="size-5" />
        </Button>
      </OutcomeBlock>
    );
  }

  const rate = kind === 'RATE_EXPIRED';
  return (
    <OutcomeBlock
      tone="amber"
      icon={TimerOff}
      title={rate ? 'Ce tarif a expiré' : 'Cette réservation a expiré'}
      description="Les tarifs changent vite. Relancez la recherche."
    >
      <Button
        className={MAIN}
        nativeButton={false}
        render={<Link href={booking ? expiredSearchUrl(booking) : ROUTES.flights} />}
      >
        Rechercher à nouveau
        <Search aria-hidden className="size-5" />
      </Button>
    </OutcomeBlock>
  );
}
