import type { FlightSegment } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { AirlineLogo } from '@/components/airline-logo';
import { Badge } from '@/components/ui/badge';
import { flightTime } from '@/lib/format';

export function SegmentRow({ segment }: Readonly<{ segment: FlightSegment }>) {
  const t = useTranslations();
  const locale = useLocale();
  const minutes = segment.durationMinutes ?? 0;
  const ends = [
    { code: segment.origin, name: segment.originName, at: segment.departingAt },
    { code: segment.destination, name: segment.destinationName, at: segment.arrivingAt },
  ];

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center gap-2">
        <AirlineLogo airline={segment.carrier} />
        <span className="font-semibold">
          {segment.carrier.name} {segment.carrier.code}
          {segment.flightNumber}
        </span>
        {segment.cabinClass && <Badge variant="outline">{t(`cabin.${segment.cabinClass}`)}</Badge>}
        <span className="text-muted-foreground ml-auto">
          {t('bookings.duration', { hours: Math.floor(minutes / 60), minutes: minutes % 60 })}
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {ends.map(({ code, name, at }) => (
          <div key={code}>
            <p className="text-2xl font-semibold tracking-tight">{code}</p>
            <p>{name}</p>
            <p className="text-muted-foreground">{flightTime(at, locale)}</p>
          </div>
        ))}
      </div>
      {segment.operatedBy.code !== segment.carrier.code && (
        <p className="text-muted-foreground">
          {t('bookings.operatedBy', { carrier: segment.operatedBy.name })}
        </p>
      )}
      {segment.seats && (
        <div className="flex flex-wrap gap-2">
          {segment.seats.map(({ traveller, designator }) => (
            <Badge key={designator} variant="secondary">
              {traveller} · {t('bookings.seat', { seat: designator })}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
