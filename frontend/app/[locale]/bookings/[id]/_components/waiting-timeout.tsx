import { Link } from '@/i18n/navigation';
import { ArrowRight, Clock, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { OutcomeBlock } from './outcome-block';

const MAIN = 'h-12 text-base font-bold';
const SECOND = 'h-12 text-base';

type WaitingTimeoutProps = {
  bookingId: string;
  onVerify: () => void;
  verifying: boolean;
  onRetry?: () => void;
  retrying: boolean;
};

export function WaitingTimeout({
  bookingId,
  onVerify,
  verifying,
  onRetry,
  retrying,
}: Readonly<WaitingTimeoutProps>) {
  if (!onRetry) {
    return (
      <OutcomeBlock
        icon={Clock}
        tone="amber"
        title="Votre paiement est en cours de traitement"
        description="Retrouvez cette réservation à tout moment dans Mes voyages."
      >
        <Button
          className={MAIN}
          nativeButton={false}
          render={<Link href={ROUTES.booking(bookingId)} />}
        >
          Voir ma réservation
          <ArrowRight aria-hidden className="size-5" />
        </Button>
        <Button
          variant="outline"
          className={SECOND}
          nativeButton={false}
          render={<Link href={ROUTES.bookings} />}
        >
          Mes voyages
        </Button>
      </OutcomeBlock>
    );
  }

  return (
    <div role="status">
      <OutcomeBlock
        heading="h2"
        icon={Clock}
        tone="amber"
        title="Nous n’avons pas reçu de confirmation."
      >
        <Button className={MAIN} onClick={onRetry} disabled={retrying}>
          Réessayer le paiement
          <RefreshCw aria-hidden className="size-5" />
        </Button>
        <Button variant="outline" className={SECOND} onClick={onVerify} disabled={verifying}>
          Vérifier maintenant
        </Button>
        <Button
          variant="ghost"
          className={SECOND}
          nativeButton={false}
          render={<Link href={ROUTES.booking(bookingId)} />}
        >
          Voir ma réservation
        </Button>
      </OutcomeBlock>
    </div>
  );
}
