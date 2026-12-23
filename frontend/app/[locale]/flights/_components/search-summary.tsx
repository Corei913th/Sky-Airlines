import { format } from 'date-fns';
import { Armchair, Pencil, PlaneLanding, PlaneTakeoff, Users } from 'lucide-react';
import type { SearchFlightsDto } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { CABIN_LABELS } from '../_lib/offer-facts';
import { DateStepper } from './date-stepper';

export function SearchSummary({
  criteria,
  onEdit,
  onDates,
}: Readonly<{
  criteria: Partial<SearchFlightsDto>;
  onEdit: () => void;
  onDates: (dates: { departureDate: string; returnDate: string | null }) => void;
}>) {
  const travellers = (criteria.adults ?? 1) + (criteria.childAges?.length ?? 0);
  const { departureDate = '', returnDate = null } = criteria;

  return (
    <div className="space-y-2 rounded-xl border bg-card p-3 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-lg font-bold">
          {criteria.origin} {returnDate ? '⇄' : '→'} {criteria.destination}
        </p>
        <Button
          variant="outline"
          className="h-11 min-w-11 font-semibold active:scale-[0.98]"
          aria-label="Modifier la recherche"
          onClick={onEdit}
        >
          <Pencil />
          Modifier
        </Button>
      </div>
      <div className="-ml-2 flex flex-wrap gap-x-3">
        <DateStepper
          icon={PlaneTakeoff}
          label="Départ"
          date={departureDate}
          min={format(new Date(), 'yyyy-MM-dd')}
          onChange={(next) =>
            onDates({
              departureDate: next,
              returnDate: returnDate && returnDate < next ? next : returnDate,
            })
          }
        />
        {returnDate && (
          <DateStepper
            icon={PlaneLanding}
            label="Retour"
            date={returnDate}
            min={departureDate}
            onChange={(next) => onDates({ departureDate, returnDate: next })}
          />
        )}
      </div>
      <p className="flex flex-wrap gap-x-3 text-sm font-medium">
        <span className="flex items-center gap-1">
          <Users aria-hidden className="size-4" />
          {travellers} voyageur{travellers > 1 ? 's' : ''}
        </span>
        <span className="flex items-center gap-1">
          <Armchair aria-hidden className="size-4" />
          {CABIN_LABELS[criteria.cabinClass ?? 'economy']}
        </span>
      </p>
    </div>
  );
}
