import { Clock, PlaneLanding, PlaneTakeoff, Waypoints } from 'lucide-react';
import type { FlightSlice } from '@sky-airlines/contracts';
import { daysLater, formatDay, formatDuration, formatTime } from '@/app/flights/_lib/offer-facts';
import { AirlineLogo } from './airline-logo';
import { RouteLine } from './route-line';

export function SliceRow({ slice }: Readonly<{ slice: FlightSlice }>) {
  const stops = slice.segments.slice(1).map((segment) => segment.origin);
  const carriers = new Map(slice.segments.map(({ carrier }) => [carrier.name, carrier]));
  const extraDays = daysLater(slice);

  return (
    <div className="grid grid-cols-[auto_auto_1fr_auto] items-center gap-3">
      <div className="flex flex-col gap-1">
        {[...carriers.values()].map((carrier) => (
          <AirlineLogo key={carrier.name} airline={carrier} />
        ))}
      </div>
      <div>
        <p className="text-lg font-semibold">{formatTime(slice.departingAt)}</p>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <PlaneTakeoff aria-label="Départ" className="size-3" />
          {slice.origin}
        </p>
        <p className="text-xs text-muted-foreground">{formatDay(slice.departingAt)}</p>
      </div>
      <div className="space-y-1 text-center text-xs text-muted-foreground">
        <p className="flex flex-wrap items-center justify-center gap-x-3">
          <span className="flex items-center gap-1">
            <Clock aria-label="Durée" className="size-3" />
            {formatDuration(slice.durationMinutes)}
          </span>
          <span
            className={
              stops.length === 0
                ? 'flex items-center gap-1 text-primary'
                : 'flex items-center gap-1'
            }
          >
            <Waypoints aria-hidden className="size-3" />
            {stops.length === 0 ? 'Direct' : `${stops.length} escale${stops.length > 1 ? 's' : ''}`}
          </span>
        </p>
        <RouteLine stops={stops} />
      </div>
      <div className="flex flex-col items-end">
        <p className="text-lg font-semibold">
          {formatTime(slice.arrivingAt)}
          {extraDays > 0 && <sup className="ml-0.5 text-xs text-destructive">+{extraDays}</sup>}
        </p>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <PlaneLanding aria-label="Arrivée" className="size-3" />
          {slice.destination}
        </p>
        <p className="text-xs text-muted-foreground">{formatDay(slice.arrivingAt)}</p>
      </div>
    </div>
  );
}
