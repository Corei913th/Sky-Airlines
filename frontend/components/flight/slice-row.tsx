import { useTranslations } from 'next-intl';
import { Clock, PlaneLanding, PlaneTakeoff, Waypoints } from 'lucide-react';
import type { FlightSlice } from '@sky-airlines/contracts';
import {
  daysLater,
  formatDay,
  formatDuration,
  formatTime,
} from '@/app/[locale]/flights/_lib/offer-facts';
import { AirlineLogo } from './airline-logo';
import { RouteLine } from './route-line';

export function SliceRow({ slice }: Readonly<{ slice: FlightSlice }>) {
  const stops = slice.segments.slice(1).map((segment) => segment.origin);
  const carriers = new Map(slice.segments.map(({ carrier }) => [carrier.name, carrier]));
  const extraDays = daysLater(slice);
  const t = useTranslations('flight');
  const common = useTranslations('common');

  return (
    <div className="grid grid-cols-[auto_auto_1fr_auto] items-center gap-2 sm:gap-3">
      <div className="flex flex-col gap-1">
        {[...carriers.values()].map((carrier) => (
          <AirlineLogo key={carrier.name} airline={carrier} className="size-7 sm:size-8" />
        ))}
      </div>
      <div>
        <p className="text-base font-semibold whitespace-nowrap sm:text-lg">
          {formatTime(slice.departingAt)}
        </p>
        <p className="flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground">
          <PlaneTakeoff aria-label={t('departure')} className="size-3 shrink-0" />
          {slice.origin}
        </p>
        <p className="text-xs whitespace-nowrap text-muted-foreground">
          {formatDay(slice.departingAt)}
        </p>
      </div>
      <div className="min-w-0 space-y-1 text-center text-xs text-muted-foreground">
        <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 sm:gap-x-3">
          <span className="flex items-center gap-1">
            <Clock aria-label={t('duration')} className="size-3 shrink-0" />
            {formatDuration(slice.durationMinutes)}
          </span>
          <span
            className={
              stops.length === 0
                ? 'flex items-center gap-1 text-primary'
                : 'flex items-center gap-1'
            }
          >
            <Waypoints aria-hidden className="size-3 shrink-0" />
            {common('stops', { count: stops.length })}
          </span>
        </p>
        <RouteLine stops={stops} />
      </div>
      <div className="flex flex-col items-end">
        <p className="text-base font-semibold whitespace-nowrap sm:text-lg">
          {formatTime(slice.arrivingAt)}
          {extraDays > 0 && <sup className="ml-0.5 text-xs text-destructive">+{extraDays}</sup>}
        </p>
        <p className="flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground">
          <PlaneLanding aria-label={t('arrival')} className="size-3 shrink-0" />
          {slice.destination}
        </p>
        <p className="text-xs whitespace-nowrap text-muted-foreground">
          {formatDay(slice.arrivingAt)}
        </p>
      </div>
    </div>
  );
}
