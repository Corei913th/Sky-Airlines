import { ArrowRight, Clock, Hourglass, Armchair } from 'lucide-react';
import type { FlightSlice } from '@sky-airlines/contracts';
import {
  CABIN_LABELS,
  daysLater,
  formatDay,
  formatDuration,
  formatTime,
} from '@/app/[locale]/flights/_lib/offer-facts';

const hour = (iso: string) => formatTime(iso).replace(':', ' h ');

function stopsText(slice: FlightSlice) {
  const stops = slice.segments.slice(1).map((segment) => segment.originName);
  if (stops.length === 0) return 'Direct';
  return `${stops.length} escale${stops.length > 1 ? 's' : ''} : ${stops.join(', ')}`;
}

function End({ code, name, iso }: Readonly<{ code: string; name: string; iso: string }>) {
  return (
    <div className="min-w-0">
      <p className="text-2xl font-bold tabular-nums">{hour(iso)}</p>
      <p className="text-sm font-semibold">{code}</p>
      <p className="truncate text-xs text-muted-foreground">{name}</p>
    </div>
  );
}

export function SummarySlice({ slice }: Readonly<{ slice: FlightSlice }>) {
  const cabin = slice.segments[0]?.cabinClass;
  const later = daysLater(slice);

  return (
    <div className="space-y-3 rounded-xl bg-muted/50 p-3">
      <p className="text-sm font-semibold capitalize">{formatDay(slice.departingAt)}</p>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <End code={slice.origin} name={slice.originName} iso={slice.departingAt} />
        <ArrowRight aria-hidden className="size-5 text-muted-foreground" />
        <End code={slice.destination} name={slice.destinationName} iso={slice.arrivingAt} />
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <Clock aria-hidden className="size-3.5" />
          {formatDuration(slice.durationMinutes)}
          {later > 0 && ` · arrivée +${later} j`}
        </li>
        <li className="flex items-center gap-1.5">
          <Hourglass aria-hidden className="size-3.5" />
          {stopsText(slice)}
        </li>
        {cabin && (
          <li className="flex items-center gap-1.5">
            <Armchair aria-hidden className="size-3.5" />
            {CABIN_LABELS[cabin]}
          </li>
        )}
      </ul>
    </div>
  );
}
