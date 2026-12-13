import type { FlightSlice } from '@sky-airlines/contracts';
import { formatDay, formatDuration, formatTime } from '../_lib/offer-facts';

const minutesBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 60_000;

export function SliceDetails({ slice }: Readonly<{ slice: FlightSlice }>) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">
        {slice.originName} → {slice.destinationName}, {formatDay(slice.departingAt)}
      </h3>
      {slice.segments.map((segment, index) => (
        <div key={`${segment.flightNumber}-${segment.departingAt}`} className="space-y-3">
          {index > 0 && (
            <p className="rounded-lg bg-muted px-3 py-2 text-xs">
              Escale à {segment.originName} ·{' '}
              {formatDuration(
                minutesBetween(slice.segments[index - 1].arrivingAt, segment.departingAt),
              )}
            </p>
          )}
          <div className="border-l-2 border-primary/40 pl-3 text-sm">
            <p>
              <strong>{formatTime(segment.departingAt)}</strong> {segment.originName} (
              {segment.origin})
            </p>
            <p>
              <strong>{formatTime(segment.arrivingAt)}</strong> {segment.destinationName} (
              {segment.destination})
            </p>
            <p className="text-xs text-muted-foreground">
              {segment.carrier.name} {segment.flightNumber} ·{' '}
              {formatDuration(segment.durationMinutes)}
              {segment.aircraft && ` · ${segment.aircraft}`}
              {segment.operatedBy.code !== segment.carrier.code &&
                ` · opéré par ${segment.operatedBy.name}`}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
