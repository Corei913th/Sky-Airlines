import { Sparkles, Tag, Zap } from 'lucide-react';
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

const ICONS = { best: Sparkles, price: Tag, duration: Zap };

export function SortTabs({
  offers,
  value,
  onChange,
}: Readonly<{ offers: FlightOffer[]; value: Sort; onChange: (sort: Sort) => void }>) {
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
      {SORTS.map((sort) => {
        const first = sortOffers(offers, sort)[0];
        const Icon = ICONS[sort];
        return (
          <button
            key={sort}
            type="button"
            aria-pressed={value === sort}
            onClick={() => onChange(sort)}
            className={cn(
              'min-h-14 min-w-36 flex-1 shrink-0 rounded-xl border bg-card p-3 text-left shadow-sm transition-colors hover:bg-accent active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100',
              value === sort &&
                'border-primary bg-primary text-primary-foreground hover:bg-primary/90',
            )}
          >
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Icon aria-hidden className={cn('size-4', value !== sort && 'text-primary')} />
              {LABELS[sort]}
            </p>
            <p
              className={cn(
                'text-sm',
                value === sort ? 'text-primary-foreground/90' : 'text-muted-foreground',
              )}
            >
              {formatMoney(first.total)}
              <span className="hidden md:inline"> · {formatDuration(durationOf(first))}</span>
            </p>
          </button>
        );
      })}
    </div>
  );
}
