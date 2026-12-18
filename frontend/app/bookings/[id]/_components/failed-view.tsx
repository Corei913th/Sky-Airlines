import Link from 'next/link';
import { TriangleAlert } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { shortReference } from '../_lib/short-reference';

export function FailedView({ bookingId }: Readonly<{ bookingId: string }>) {
  return (
    <div role="status">
      <EmptyState
        icon={TriangleAlert}
        title="Nous n’avons pas pu émettre votre billet"
        description={`Votre paiement a bien été reçu. Conservez cette référence : ${shortReference(bookingId)}.`}
      >
        <Button className="min-h-11" nativeButton={false} render={<Link href={ROUTES.bookings} />}>
          Voir mes voyages
        </Button>
      </EmptyState>
    </div>
  );
}
