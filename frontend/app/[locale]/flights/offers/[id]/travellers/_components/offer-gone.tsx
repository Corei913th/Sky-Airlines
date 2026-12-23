import { Link } from '@/i18n/navigation';
import { TimerOff } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';

export function OfferGone({ searchHref }: Readonly<{ searchHref: string }>) {
  return (
    <EmptyState
      icon={TimerOff}
      title="Ce tarif n’est plus disponible"
      description="Les tarifs changent vite : relancez la recherche pour voir les prix actuels."
    >
      <Button className="h-12" nativeButton={false} render={<Link href={searchHref} />}>
        Relancer la recherche
      </Button>
    </EmptyState>
  );
}
