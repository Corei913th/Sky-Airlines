'use client';

import { Plane, PlaneTakeoff, SlidersHorizontal, TriangleAlert } from 'lucide-react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { OfferList } from './offer-list';
import { ResultFilters } from './result-filters';

export function FlightResults({
  offers,
  isLoading,
  error,
  onRetry,
}: Readonly<{
  offers: FlightOffer[] | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
}>) {
  if (isLoading) {
    return (
      <div className="space-y-3" aria-busy="true">
        <p className="text-sm text-muted-foreground" role="status">
          Recherche des meilleurs tarifs…
        </p>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title="La recherche n'a pas abouti"
        description={getFriendlyErrorMessage(error, 'Vérifiez votre connexion puis réessayez.')}
      >
        <Button onClick={onRetry}>Réessayer</Button>
      </EmptyState>
    );
  }

  if (!offers) {
    return (
      <EmptyState
        icon={PlaneTakeoff}
        title="Où partez-vous ?"
        description="Choisissez un départ, une destination et une date : les prix affichés sont en FCFA, frais inclus."
      />
    );
  }

  if (offers.length === 0) {
    return (
      <EmptyState
        icon={Plane}
        title="Aucun vol trouvé"
        description="Essayez une autre date, un aéroport voisin ou autorisez des escales."
      />
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
      <aside className="hidden rounded-xl border p-4 lg:block">
        <ResultFilters offers={offers} />
      </aside>
      <div className="space-y-3">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" className="w-full lg:hidden" />}>
            <SlidersHorizontal />
            Filtres
          </DialogTrigger>
          <DialogContent className="max-h-[85vh] overflow-y-auto">
            <DialogTitle>Filtres</DialogTitle>
            <ResultFilters offers={offers} />
          </DialogContent>
        </Dialog>
        <OfferList offers={offers} />
      </div>
    </div>
  );
}
