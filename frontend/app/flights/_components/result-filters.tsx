'use client';

import type { FlightOffer } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { carriersOf } from '../_lib/offer-facts';
import { PERIODS, type Period } from '../_lib/sort-and-filter';
import { useResultView } from '../_lib/use-result-view';
import { FilterGroup } from './filter-group';

const STOPS = [
  { value: null, label: 'Toutes' },
  { value: 0, label: 'Direct' },
  { value: 1, label: '1 max.' },
];

export function ResultFilters({ offers }: Readonly<{ offers: FlightOffer[] }>) {
  const [view, setView] = useResultView();
  const airlines = [...new Set(offers.flatMap(carriersOf))].sort();

  return (
    <div className="space-y-6">
      <label className="flex min-h-11 items-center gap-3 text-base font-semibold active:bg-muted">
        <Checkbox
          checked={view.mobileMoney}
          onCheckedChange={(checked) => void setView({ mobileMoney: checked || null })}
        />
        Payable par Mobile Money
      </label>
      <fieldset>
        <legend className="mb-2 text-base font-semibold">Escales</legend>
        <div className="grid grid-cols-3 gap-2">
          {STOPS.map(({ value, label }) => (
            <Button
              key={label}
              className="h-11 text-base"
              variant={view.maxStops === value ? 'default' : 'outline'}
              aria-pressed={view.maxStops === value}
              onClick={() => void setView({ maxStops: value })}
            >
              {label}
            </Button>
          ))}
        </div>
      </fieldset>
      <FilterGroup
        title="Heure de départ"
        options={Object.entries(PERIODS).map(([value, { label }]) => ({ value, label }))}
        selected={view.periods}
        onChange={(next) => void setView({ periods: next as Period[] })}
      />
      <FilterGroup
        title="Compagnies"
        options={airlines.map((name) => ({ value: name, label: name }))}
        selected={view.airlines}
        onChange={(next) => void setView({ airlines: next })}
      />
      <Button
        variant="outline"
        className="h-11 w-full"
        onClick={() =>
          void setView({ maxStops: null, airlines: null, periods: null, mobileMoney: null })
        }
      >
        Réinitialiser les filtres
      </Button>
    </div>
  );
}
