import Link from 'next/link';
import { Clock } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';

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
      <EmptyState
        icon={Clock}
        title="Votre paiement est en cours de traitement"
        description="Retrouvez cette réservation à tout moment dans Mes voyages."
      >
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            className="min-h-11"
            nativeButton={false}
            render={<Link href={ROUTES.booking(bookingId)} />}
          >
            Voir ma réservation
          </Button>
          <Button
            variant="outline"
            className="min-h-11"
            nativeButton={false}
            render={<Link href={ROUTES.bookings} />}
          >
            Mes voyages
          </Button>
        </div>
      </EmptyState>
    );
  }

  return (
    <section role="status" className="space-y-4 rounded-xl border bg-card p-6 text-center">
      <h2 className="text-xl font-bold">Nous n’avons pas reçu de confirmation.</h2>
      <div className="flex flex-col gap-2">
        <Button className="min-h-11" onClick={onRetry} disabled={retrying}>
          Réessayer le paiement
        </Button>
        <Button variant="outline" className="min-h-11" onClick={onVerify} disabled={verifying}>
          Vérifier maintenant
        </Button>
        <Button
          variant="link"
          className="min-h-11"
          nativeButton={false}
          render={<Link href={ROUTES.booking(bookingId)} />}
        >
          Voir ma réservation
        </Button>
      </div>
    </section>
  );
}
