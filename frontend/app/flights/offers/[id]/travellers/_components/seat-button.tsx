import type { Money, Seat } from '@sky-airlines/contracts';
import { X } from 'lucide-react';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';

export const SEAT_BASE = 'flex size-11 flex-col items-center justify-center rounded-lg text-xs';
export const FREE_SEAT = 'border-2 border-primary bg-background font-semibold';
export const TAKEN_SEAT = 'border border-dashed bg-muted text-muted-foreground';
export const CHOSEN_SEAT = 'border-2 border-primary bg-primary font-bold text-primary-foreground';

// The cell is too narrow for a full amount: the exact one is in the label and the passenger list.
const shortAmount = new Intl.NumberFormat('fr-FR', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

type SeatButtonProps = Readonly<{
  seat: Seat;
  price: Money | undefined;
  /** Number of the passenger holding the seat. */
  holder: number | undefined;
  mine: boolean;
  onPick: () => void;
}>;

export function SeatButton({ seat, price, holder, mine, onPick }: SeatButtonProps) {
  if (!price) {
    return (
      <span
        role="img"
        aria-label={`Siège ${seat.designator}, indisponible`}
        className={cn(SEAT_BASE, TAKEN_SEAT)}
      >
        <X aria-hidden className="size-4" />
      </span>
    );
  }

  const held = holder !== undefined;
  return (
    <button
      type="button"
      aria-pressed={mine}
      aria-label={`Siège ${seat.designator}, ${held ? `voyageur ${holder}` : formatMoney(price)}`}
      disabled={held && !mine}
      onClick={onPick}
      className={cn(
        SEAT_BASE,
        'transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none',
        held ? CHOSEN_SEAT : cn(FREE_SEAT, 'hover:bg-accent'),
        held && !mine && 'opacity-60',
      )}
    >
      {seat.designator}
      <span className="text-[0.625rem] font-normal">
        {held ? `n° ${holder}` : shortAmount.format(Number(price.amount))}
      </span>
    </button>
  );
}
