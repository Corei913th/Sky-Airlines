import { useTranslations } from 'next-intl';
import type { SeatMap } from '@sky-airlines/contracts';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { cn } from '@/lib/utils';
import { seatOf } from '../_lib/seat-choice';

export type SeatedPassenger = { id: string; number: number; name: string };

type SeatPassengersProps = Readonly<{
  passengers: SeatedPassenger[];
  map: SeatMap;
  chosen: string[];
  activeId: string;
  onSelect: (id: string) => void;
}>;

export function SeatPassengers({
  passengers,
  map,
  chosen,
  activeId,
  onSelect,
}: SeatPassengersProps) {
  const show = useDisplayAmount();
  const t = useTranslations('seats');
  return (
    <ul aria-label={t('for')} className="grid gap-2 sm:grid-cols-2">
      {passengers.map(({ id, number, name }) => {
        const seat = seatOf(map, id, chosen);
        return (
          <li key={id}>
            <button
              type="button"
              aria-pressed={id === activeId}
              onClick={() => onSelect(id)}
              className={cn(
                'min-h-11 w-full rounded-lg border px-3 py-2 text-left transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none',
                id === activeId && 'border-primary bg-primary/10',
              )}
            >
              <span className="block truncate font-semibold">
                {number}. {name}
              </span>
              <span className="block text-muted-foreground tabular-nums">
                {seat ? `${seat.designator} · ${formatMoney(show(seat.total))}` : t('none')}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
