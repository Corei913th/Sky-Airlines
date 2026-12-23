'use client';

import type { FlightOfferDetail } from '@sky-airlines/contracts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSeatMaps } from '@/hooks/queries/flights/use-seat-maps';
import { CabinPlan } from './cabin-plan';
import { SeatLegend } from './seat-legend';
import { SectionCard } from './section-card';

export function SeatSection({ offer }: Readonly<{ offer: FlightOfferDetail }>) {
  const { data: maps } = useSeatMaps(offer.id);
  // No map, or the airline could not give one: the step simply does not offer seats.
  if (!maps?.length) return null;

  const segments = offer.slices.flatMap((slice) => slice.segments);
  const flights = maps.map((map) => {
    const segment = segments.find((s) => s.id === map.segmentId);
    return { map, label: segment ? `${segment.origin} → ${segment.destination}` : 'Vol' };
  });

  return (
    <SectionCard step={3} title="Choisissez votre siège" hint="Faites défiler pour voir la cabine.">
      <Tabs defaultValue={flights[0].map.segmentId} className="min-w-0 gap-4">
        <TabsList className="max-w-full justify-start overflow-x-auto">
          {flights.map(({ map, label }) => (
            <TabsTrigger key={map.segmentId} value={map.segmentId}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <SeatLegend />
        {flights.map(({ map, label }) => (
          <TabsContent key={map.segmentId} value={map.segmentId} className="min-w-0">
            <CabinPlan cabins={map.cabins} label={`Plan de la cabine ${label}`} />
          </TabsContent>
        ))}
      </Tabs>
    </SectionCard>
  );
}
