'use client';

import { Plane, RefreshCw, TriangleAlert } from 'lucide-react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { DestinationBanner } from '@/components/flight/destination-banner';
import { LoadingFlights } from './loading-flights';
import { MobileFilters } from './mobile-filters';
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
    return <LoadingFlights message="Recherche des meilleurs tarifs…" rows={4} />;
  }

  if (error) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title="La recherche n'a pas abouti"
        description={getFriendlyErrorMessage(error, 'Vérifiez votre connexion puis réessayez.')}
      >
        <Button className="h-12 font-semibold" onClick={onRetry}>
          <RefreshCw aria-hidden />
          Réessayer
        </Button>
      </EmptyState>
    );
  }

  if (!offers) {
    return null;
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
    <div className="space-y-6">
      <DestinationBanner slices={offers[0]?.slices ?? []} />
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
        <aside className="hidden rounded-xl border bg-card p-4 shadow-sm lg:block">
          <ResultFilters offers={offers} />
        </aside>
        <div className="min-w-0 space-y-3">
          <MobileFilters offers={offers} />
          <OfferList offers={offers} />
        </div>
      </div>
    </div>
  );
}
