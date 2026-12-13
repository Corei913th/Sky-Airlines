import type { FlightOffer } from '@sky-airlines/contracts';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';
import { durationOf, formatDuration } from '../_lib/offer-facts';
import { SORTS, sortOffers, type Sort } from '../_lib/sort-and-filter';

const LABELS: Record<Sort, string> = {
  best: 'Meilleur',
  price: 'Moins cher',
  duration: 'Plus rapide',
};

export function SortTabs({
  offers,
  value,
  onChange,
}: Readonly<{ offers: FlightOffer[]; value: Sort; onChange: (sort: Sort) => void }>) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {SORTS.map((sort) => {
        const first = sortOffers(offers, sort)[0];
        return (
          <button
            key={sort}
            type="button"
            aria-pressed={value === sort}
            onClick={() => onChange(sort)}
            className={cn(
              'rounded-xl border p-3 text-left transition-colors hover:bg-accent',
              value === sort && 'border-primary bg-primary/10',
            )}
          >
            <p className="text-sm font-semibold">{LABELS[sort]}</p>
            <p className="text-xs text-muted-foreground">
              {formatMoney(first.total)}
              <span className="hidden sm:inline"> · {formatDuration(durationOf(first))}</span>
            </p>
          </button>
        );
      })}
    </div>
  );
}
