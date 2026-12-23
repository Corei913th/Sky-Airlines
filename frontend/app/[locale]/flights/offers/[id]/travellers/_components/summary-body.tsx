import { Tag, Timer, Users } from 'lucide-react';
import type { FlightOfferDetail, Money } from '@sky-airlines/contracts';
import { AirlineLogo } from '@/components/flight/airline-logo';
import { DestinationBanner } from '@/components/flight/destination-banner';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { SummarySlice } from './summary-slice';

type SummaryBodyProps = Readonly<{ offer: FlightOfferDetail; total: Money }>;

const KIND_LABELS = { adult: 'adulte', child: 'enfant', infant_without_seat: 'bébé' } as const;

function travellersText({ passengers }: FlightOfferDetail) {
  const count = (type: keyof typeof KIND_LABELS) =>
    passengers.filter((p) => p.type === type).length;
  return (Object.keys(KIND_LABELS) as (keyof typeof KIND_LABELS)[])
    .filter(count)
    .map((type) => `${count(type)} ${KIND_LABELS[type]}${count(type) > 1 ? 's' : ''}`)
    .join(', ');
}

function validUntil(iso: string) {
  const date = new Date(iso);
  return `${date.getHours()} h ${String(date.getMinutes()).padStart(2, '0')}`;
}

export function SummaryBody({ offer, total }: SummaryBodyProps) {
  const show = useDisplayAmount();
  return (
    <div className="space-y-4">
      <div className="[&>div]:h-52 lg:[&>div]:h-64">
        <DestinationBanner slices={offer.slices} />
      </div>
      <p className="flex items-center gap-3 text-lg font-semibold">
        <AirlineLogo airline={offer.owner} />
        {offer.owner.name}
      </p>
      {offer.slices.map((slice) => (
        <SummarySlice key={`${slice.origin}-${slice.departingAt}`} slice={slice} />
      ))}
      <div className="space-y-1 border-t pt-4 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <Users aria-hidden className="size-4" />
          {travellersText(offer)}
        </p>
        <p className="pt-1 text-2xl font-bold text-foreground tabular-nums">
          {formatMoney(show(total))}
        </p>
        <p className="flex items-center gap-2 text-xs">
          <Tag aria-hidden className="size-4" />
          Frais inclus
        </p>
        <p className="flex items-center gap-2 text-xs">
          <Timer aria-hidden className="size-4" />
          Tarif valable jusqu’à {validUntil(offer.expiresAt)}
        </p>
      </div>
    </div>
  );
}
