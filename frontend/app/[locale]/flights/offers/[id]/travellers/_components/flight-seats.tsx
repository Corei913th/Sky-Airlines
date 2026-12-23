import { useTranslations } from 'next-intl';
import type { SeatMap } from '@sky-airlines/contracts';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { holderOf, toggleSeat } from '../_lib/seat-choice';
import { CabinPlan } from './cabin-plan';
import { SeatButton } from './seat-button';
import { SeatPassengers, type SeatedPassenger } from './seat-passengers';

type FlightSeatsProps = Readonly<{
  map: SeatMap;
  label: string;
  passengers: SeatedPassenger[];
  chosen: string[];
  activeId: string;
  onSelect: (id: string) => void;
  onChange: (chosen: string[]) => void;
}>;

export function FlightSeats(props: FlightSeatsProps) {
  const { map, label, chosen, onChange, passengers, activeId, onSelect } = props;
  const show = useDisplayAmount();
  const t = useTranslations('seats');
  return (
    <div className="space-y-3">
      <SeatPassengers
        map={map}
        chosen={chosen}
        passengers={passengers}
        activeId={activeId}
        onSelect={onSelect}
      />
      <CabinPlan
        cabins={map.cabins}
        label={t('plan', { flight: label })}
        renderSeat={(seat) => {
          const holder = holderOf(seat, chosen);
          const price = seat.options.find((o) => o.passengerId === activeId)?.total;
          return (
            <SeatButton
              seat={seat}
              price={price && show(price)}
              holder={passengers.find((p) => p.id === holder)?.number}
              mine={holder === activeId}
              onPick={() => onChange(toggleSeat(chosen, map, activeId, seat))}
            />
          );
        }}
      />
    </div>
  );
}
