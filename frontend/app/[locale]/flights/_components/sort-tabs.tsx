import { Sparkles, Tag, Zap } from 'lucide-react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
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
  const show = useDisplayAmount();
  return (
    <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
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
              'min-h-14 min-w-0 rounded-xl border bg-card p-2 text-left shadow-sm transition-colors hover:bg-accent active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 sm:p-3',
              value === sort &&
                'border-primary bg-primary text-primary-foreground hover:bg-primary/90',
            )}
          >
            <p className="flex items-center gap-1 text-xs font-semibold sm:gap-1.5 sm:text-sm">
              <Icon
                aria-hidden
                className={cn('size-3.5 shrink-0 sm:size-4', value !== sort && 'text-primary')}
              />
              <span className="truncate">{LABELS[sort]}</span>
            </p>
            <p
              className={cn(
                'truncate text-xs sm:text-sm',
                value === sort ? 'text-primary-foreground/90' : 'text-muted-foreground',
              )}
            >
              {formatMoney(show(first.total))}
              <span className="hidden md:inline"> · {formatDuration(durationOf(first))}</span>
            </p>
          </button>
        );
      })}
    </div>
  );
}
