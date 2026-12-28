import { useTranslations } from 'next-intl';
import { Hourglass } from 'lucide-react';
import type { FlightSlice } from '@sky-airlines/contracts';
import { formatDay, formatDuration } from '@/app/[locale]/flights/_lib/offer-facts';
import { SegmentBags } from './segment-bags';
import { SegmentTimeline } from './segment-timeline';

const minutesBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 60_000;

export function SliceDetails({ slice }: Readonly<{ slice: FlightSlice }>) {
  const t = useTranslations('flight');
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
              {t('layover', { city: segment.originName })} ·{' '}
              {formatDuration(
                minutesBetween(slice.segments[index - 1].arrivingAt, segment.departingAt),
              )}
            </p>
          )}
          <SegmentTimeline segment={segment} />
          {segment.seats && (
            <ul aria-label={t('seats')} className="flex flex-wrap gap-2 text-sm">
              {segment.seats.map((seat) => (
                <li key={seat.designator} className="rounded-lg bg-muted px-3 py-1">
                  {t('seat')} <strong>{seat.designator}</strong> · {seat.traveller}
                </li>
              ))}
            </ul>
          )}
          {segment.bags && <SegmentBags bags={segment.bags} />}
        </div>
      ))}
    </div>
  );
}
