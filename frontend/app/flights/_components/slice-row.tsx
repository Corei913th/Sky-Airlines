import type { FlightSlice } from '@sky-airlines/contracts';
import { daysLater, formatDay, formatDuration, formatTime } from '../_lib/offer-facts';

export function SliceRow({ slice }: Readonly<{ slice: FlightSlice }>) {
  const stops = slice.segments.slice(1).map((segment) => segment.origin);
  const extraDays = daysLater(slice);

  return (
    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
      <div>
        <p className="text-lg font-semibold">{formatTime(slice.departingAt)}</p>
        <p className="text-xs text-muted-foreground">
          {slice.origin} · {formatDay(slice.departingAt)}
        </p>
      </div>
      <div className="text-center text-xs text-muted-foreground">
        <p>{formatDuration(slice.durationMinutes)}</p>
        <div className="my-1 h-px bg-border" />
        <p className={stops.length === 0 ? 'text-primary' : undefined}>
          {stops.length === 0
            ? 'Direct'
            : `${stops.length} escale${stops.length > 1 ? 's' : ''} · ${stops.join(', ')}`}
        </p>
      </div>
      <div className="text-right">
        <p className="text-lg font-semibold">
          {formatTime(slice.arrivingAt)}
          {extraDays > 0 && <sup className="ml-0.5 text-xs text-destructive">+{extraDays}</sup>}
        </p>
        <p className="text-xs text-muted-foreground">{slice.destination}</p>
      </div>
    </div>
  );
}
