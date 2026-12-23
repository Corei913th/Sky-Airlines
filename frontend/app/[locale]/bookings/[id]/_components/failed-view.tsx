import { Link } from '@/i18n/navigation';
import { ArrowRight, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { shortReference } from '../_lib/short-reference';
import { OutcomeBlock } from './outcome-block';

export function FailedView({ bookingId }: Readonly<{ bookingId: string }>) {
  return (
    <div role="status">
      <OutcomeBlock
        tone="red"
        icon={TriangleAlert}
        title="Nous n’avons pas pu émettre votre billet"
        description={`Votre paiement a bien été reçu. Conservez cette référence : ${shortReference(bookingId)}.`}
      >
        <Button
          className="h-12 text-base font-bold"
          nativeButton={false}
          render={<Link href={ROUTES.bookings} />}
        >
          Voir mes voyages
          <ArrowRight aria-hidden className="size-5" />
        </Button>
      </OutcomeBlock>
    </div>
  );
}
