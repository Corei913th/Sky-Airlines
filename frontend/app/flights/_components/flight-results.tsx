'use client';

import { useMemo, useState } from 'react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { FlightOfferCard } from './flight-offer-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { getFriendlyErrorMessage } from '@/lib/api-error';

type SortOption = 'price' | 'duration';

const SORT_LABELS: Record<SortOption, string> = {
  price: 'Moins cher',
  duration: 'Plus rapide',
};

function totalDurationMinutes(offer: FlightOffer): number {
  return offer.slices.reduce((sum, slice) => sum + slice.durationMinutes, 0);
}

function isDirect(offer: FlightOffer): boolean {
  return offer.slices.every((slice) => slice.segments.length === 1);
}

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
  const [sortBy, setSortBy] = useState<SortOption>('price');
  const [directOnly, setDirectOnly] = useState(false);

  // The whole result set is already in memory (the backend caps it at 50, no server-side
  // pagination) — sorting/filtering here is real, not decorative.
  const visible = useMemo(() => {
    const filtered = offers && directOnly ? offers.filter(isDirect) : (offers ?? []);
    return [...filtered].sort((a, b) =>
      sortBy === 'price'
        ? Number(a.total.amount) - Number(b.total.amount)
        : totalDurationMinutes(a) - totalDurationMinutes(b),
    );
  }, [offers, sortBy, directOnly]);

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <p className="text-muted-foreground">
          {getFriendlyErrorMessage(error, 'La recherche a échoué.')}
        </p>
        <Button variant="outline" onClick={onRetry}>
          Réessayer
        </Button>
      </div>
    );
  }

  if (!offers) return null;

  if (offers.length === 0) {
    return (
      <p className="py-10 text-center text-muted-foreground">Aucun vol trouvé pour ces critères.</p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={directOnly} onCheckedChange={(checked) => setDirectOnly(!!checked)} />
          Vols directs uniquement
        </label>
        <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
          <SelectTrigger>
            <SelectValue>{(value: SortOption) => SORT_LABELS[value]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="price">Moins cher</SelectItem>
            <SelectItem value="duration">Plus rapide</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {visible.map((offer) => (
        <FlightOfferCard key={offer.id} offer={offer} />
      ))}
    </div>
  );
}
