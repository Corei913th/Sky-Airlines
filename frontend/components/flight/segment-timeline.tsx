import { useTranslations } from 'next-intl';
import { Armchair, Clock, Plane, PlaneLanding, PlaneTakeoff } from 'lucide-react';
import type { FlightSegment } from '@sky-airlines/contracts';
import { formatDuration } from '@/app/[locale]/flights/_lib/offer-facts';
import { AirlineLogo } from './airline-logo';
import { TimelinePoint } from './timeline-point';

export function SegmentTimeline({ segment }: Readonly<{ segment: FlightSegment }>) {
  const t = useTranslations('flight');
  const cabins = useTranslations('cabin');
  const facts = [
    { icon: Clock, text: formatDuration(segment.durationMinutes) },
    { icon: Plane, text: segment.aircraft },
    { icon: Armchair, text: segment.cabinClass && cabins(segment.cabinClass) },
  ];

  return (
    <div className="ml-1.5 space-y-3 border-l-2 border-primary/30 pl-4">
      <TimelinePoint
        icon={PlaneTakeoff}
        label={t('departure')}
        at={segment.departingAt}
        airport={segment.originName}
        code={segment.origin}
      />
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <AirlineLogo airline={segment.carrier} />
        <div className="space-y-1">
          <p className="font-medium text-foreground">
            {segment.carrier.name} {segment.flightNumber}
          </p>
          <p className="flex flex-wrap gap-x-3 gap-y-1">
            {facts.map(
              ({ icon: Icon, text }, index) =>
                text && (
                  <span key={index} className="flex items-center gap-1">
                    <Icon aria-hidden className="size-3" />
                    {text}
                  </span>
                ),
            )}
          </p>
          {segment.operatedBy.code !== segment.carrier.code && (
            <p>{t('operatedBy', { airline: segment.operatedBy.name })}</p>
          )}
        </div>
      </div>
      <TimelinePoint
        icon={PlaneLanding}
        label={t('arrival')}
        at={segment.arrivingAt}
        airport={segment.destinationName}
        code={segment.destination}
      />
    </div>
  );
}
