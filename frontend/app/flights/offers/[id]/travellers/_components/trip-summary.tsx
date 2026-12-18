'use client';

import { useState } from 'react';
import { ChevronDown, Tag, Timer, Users } from 'lucide-react';
import type { FlightOfferDetail, Money } from '@sky-airlines/contracts';
import { DestinationBanner } from '@/components/flight/destination-banner';
import { AirlineLogo } from '@/components/flight/airline-logo';
import { CABIN_LABELS, formatDay, formatTime } from '@/app/flights/_lib/offer-facts';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';

type TripSummaryProps = Readonly<{ offer: FlightOfferDetail; total: Money }>;

function stopsText(stops: number) {
  if (stops === 0) return 'Direct';
  return `${stops} escale${stops > 1 ? 's' : ''}`;
}

function SummaryBody({ offer, total }: TripSummaryProps) {
  const until = new Date(offer.expiresAt).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const travellers = offer.passengers.length;

  return (
    <div className="space-y-4">
      <DestinationBanner slices={offer.slices} />
      <p className="flex items-center gap-2 font-medium">
        <AirlineLogo airline={offer.owner} />
        {offer.owner.name}
      </p>
      {offer.slices.map((slice) => (
        <div key={`${slice.origin}-${slice.departingAt}`} className="text-sm">
          <p className="font-semibold">
            {slice.originName} → {slice.destinationName}
          </p>
          <p className="text-muted-foreground">
            {formatDay(slice.departingAt)}, {formatTime(slice.departingAt)} –{' '}
            {formatTime(slice.arrivingAt)}
          </p>
          <p className="text-muted-foreground">
            {stopsText(slice.segments.length - 1)} ·{' '}
            {CABIN_LABELS[slice.segments[0]?.cabinClass ?? 'economy']}
          </p>
        </div>
      ))}
      <div className="space-y-1 border-t pt-3 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <Users aria-hidden className="size-4" />
          {travellers} voyageur{travellers > 1 && 's'}
        </p>
        <p className="text-3xl font-bold text-foreground">{formatMoney(total)}</p>
        <p className="flex items-center gap-2 text-xs">
          <Tag aria-hidden className="size-4" />
          Frais inclus
        </p>
        <p className="flex items-center gap-2 text-xs">
          <Timer aria-hidden className="size-4" />
          Tarif valable jusqu’à {until}
        </p>
      </div>
    </div>
  );
}

export function TripSummary(props: TripSummaryProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="sticky top-20 z-40 -mx-4 border-b bg-background/95 backdrop-blur lg:hidden">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex min-h-11 w-full items-center justify-between px-4 text-sm font-semibold transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Votre voyage · {formatMoney(props.total)}
          <ChevronDown
            aria-hidden
            className={cn('size-4 transition-transform duration-200', open && 'rotate-180')}
          />
        </button>
        {open && (
          <div className="max-h-[70vh] animate-in overflow-y-auto border-t p-4 duration-200 fade-in slide-in-from-top-1">
            <SummaryBody {...props} />
          </div>
        )}
      </div>
      <aside className="hidden rounded-xl border bg-card p-4 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:block">
        <SummaryBody {...props} />
      </aside>
    </>
  );
}
