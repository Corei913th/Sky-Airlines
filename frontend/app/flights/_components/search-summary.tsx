import { Pencil } from 'lucide-react';
import type { SearchFlightsDto } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { formatDay } from '../_lib/offer-facts';

export function SearchSummary({
  criteria,
  onEdit,
}: Readonly<{ criteria: Partial<SearchFlightsDto>; onEdit: () => void }>) {
  const travellers = (criteria.adults ?? 1) + (criteria.childAges?.length ?? 0);

  return (
    <div className="sticky top-20 z-30 flex items-center justify-between gap-3 rounded-xl border bg-card p-3 shadow-sm">
      <div>
        <p className="font-semibold">
          {criteria.origin} {criteria.returnDate ? '⇄' : '→'} {criteria.destination}
        </p>
        <p className="text-sm text-muted-foreground">
          {criteria.departureDate && formatDay(criteria.departureDate)}
          {criteria.returnDate && ` – ${formatDay(criteria.returnDate)}`} · {travellers} voyageur
          {travellers > 1 ? 's' : ''}
        </p>
      </div>
      <Button variant="outline" onClick={onEdit}>
        <Pencil />
        Modifier
      </Button>
    </div>
  );
}
