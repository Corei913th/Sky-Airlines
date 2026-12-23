import { useTranslations } from 'next-intl';
import { INTL_LOCALES, pageLocale } from '@/lib/i18n/page-locale';
import type { Money, Seat } from '@sky-airlines/contracts';
import { X } from 'lucide-react';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';

export const SEAT_BASE = 'flex size-11 flex-col items-center justify-center rounded-lg text-xs';
export const FREE_SEAT = 'border-2 border-primary bg-background font-semibold';
export const TAKEN_SEAT = 'border border-dashed bg-muted text-muted-foreground';
export const CHOSEN_SEAT = 'border-2 border-primary bg-primary font-bold text-primary-foreground';

// The cell is too narrow for a full amount: the exact one is in the label and the passenger list.
const shortAmount = (amount: number) =>
  new Intl.NumberFormat(INTL_LOCALES[pageLocale()], {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount);

type SeatButtonProps = Readonly<{
  seat: Seat;
  price: Money | undefined;
  /** Number of the passenger holding the seat. */
  holder: number | undefined;
  mine: boolean;
  onPick: () => void;
}>;

export function SeatButton({ seat, price, holder, mine, onPick }: SeatButtonProps) {
  const t = useTranslations('seats');
  if (!price) {
    return (
      <span
        role="img"
        aria-label={t('takenLabel', { seat: seat.designator })}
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
      aria-label={
        held
          ? t('heldLabel', { seat: seat.designator, number: holder })
          : t('freeLabel', { seat: seat.designator, price: formatMoney(price) })
      }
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
        {held ? t('holder', { number: holder }) : shortAmount(Number(price.amount))}
      </span>
    </button>
  );
}
