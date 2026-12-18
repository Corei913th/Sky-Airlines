import Link from 'next/link';
import { Ban, History, Plane } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import type { TripTab } from '../_lib/bucket';

const EMPTY = {
  'a-venir': {
    icon: Plane,
    title: 'Aucun voyage à venir',
    description: 'Vos prochaines réservations apparaîtront ici.',
  },
  passes: {
    icon: History,
    title: 'Aucun voyage passé',
    description: 'Les voyages terminés apparaîtront ici.',
  },
  annules: {
    icon: Ban,
    title: 'Rien d’annulé ou d’expiré',
    description: 'Les réservations annulées ou expirées apparaîtront ici.',
  },
};

export function TripsEmpty({ tab }: Readonly<{ tab: TripTab }>) {
  return (
    <EmptyState {...EMPTY[tab]}>
      {tab === 'a-venir' && (
        <Button className="h-11 px-4" nativeButton={false} render={<Link href={ROUTES.flights} />}>
          Rechercher un vol
        </Button>
      )}
    </EmptyState>
  );
}
