import { Hourglass } from 'lucide-react';
import type { FlightSlice } from '@sky-airlines/contracts';
import { formatDay, formatDuration } from '@/app/flights/_lib/offer-facts';
import { SegmentTimeline } from './segment-timeline';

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
            <p className="flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs">
              <Hourglass aria-hidden className="size-4 text-amber-600" />
              Escale à {segment.originName} ·{' '}
              {formatDuration(
                minutesBetween(slice.segments[index - 1].arrivingAt, segment.departingAt),
              )}
            </p>
          )}
          <SegmentTimeline segment={segment} />
        </div>
      ))}
    </div>
  );
}
