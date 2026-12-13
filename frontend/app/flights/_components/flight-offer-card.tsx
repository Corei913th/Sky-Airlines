import { Plane } from 'lucide-react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { formatMoney } from '@/lib/format-money';

function formatDuration(minutes: number): string {
  return `${Math.floor(minutes / 60)}h${(minutes % 60).toString().padStart(2, '0')}`;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export function FlightOfferCard({ offer }: Readonly<{ offer: FlightOffer }>) {
  const outbound = offer.slices[0];
  const stops = outbound.segments.length - 1;

  return (
    <div className="rounded-xl border border-border bg-card p-2 transition-shadow hover:shadow-lg">
      <div className="flex items-center justify-between gap-4 p-2">
        <div className="flex flex-1 items-center gap-3">
          <Plane className="h-5 w-5 shrink-0 text-muted-foreground" />
          <div>
            <p className="text-xs text-muted-foreground">{outbound.segments[0].carrier.name}</p>
            <p className="font-semibold">
              {formatTime(outbound.departingAt)} {outbound.origin} —{' '}
              {formatTime(outbound.arrivingAt)} {outbound.destination}
            </p>
            <p className="text-sm text-muted-foreground">
              {formatDuration(outbound.durationMinutes)} ·{' '}
              {stops === 0 ? 'Direct' : `${stops} escale${stops > 1 ? 's' : ''}`}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="text-right">
            <div className="mb-1 text-xs text-muted-foreground">1 option de réservation</div>
            <div className="mb-2 text-2xl leading-tight font-bold">{formatMoney(offer.total)}</div>
            <div className="rounded-lg bg-blue-900 px-5 py-2 text-sm font-medium text-white">
              À partir de {formatMoney(offer.total)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
