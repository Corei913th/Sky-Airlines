'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { parseAsString, useQueryState } from 'nuqs';
import { useController, useFormContext } from 'react-hook-form';
import type { FlightOfferDetail } from '@sky-airlines/contracts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSeatMaps } from '@/hooks/queries/flights/use-seat-maps';
import type { BookingFormValues } from '../_lib/booking-form';
import { useSeatedPassengers } from '../_lib/use-seated-passengers';
import { FlightSeats } from './flight-seats';
import { SeatLegend } from './seat-legend';
import { SectionCard } from './section-card';

type SeatSectionProps = Readonly<{ offer: FlightOfferDetail; step: number }>;

export function SeatSection({ offer, step }: SeatSectionProps) {
  const { data: maps } = useSeatMaps(offer.id);
  const { control } = useFormContext<BookingFormValues>();
  const { field } = useController({ control, name: 'seats' });
  const passengers = useSeatedPassengers(offer.passengers);
  const t = useTranslations('seats');
  const [flight, setFlight] = useQueryState('flight', parseAsString);
  const [activeId, setActiveId] = useState(() => passengers[0]?.id ?? '');
  // No map, or the airline could not give one: the step simply does not offer seats.
  if (!maps?.length) return null;

  const segments = offer.slices.flatMap((slice) => slice.segments);
  const flights = maps.map((map) => {
    const segment = segments.find((s) => s.id === map.segmentId);
    return { map, label: segment ? `${segment.origin} → ${segment.destination}` : t('flight') };
  });

  return (
    <SectionCard step={step} title={t('title')} hint={t('hint')}>
      <Tabs
        value={
          flights.some(({ map }) => map.segmentId === flight) ? flight : flights[0].map.segmentId
        }
        onValueChange={(next) => void setFlight(String(next))}
        className="min-w-0 gap-4"
      >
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
            <FlightSeats
              map={map}
              label={label}
              passengers={passengers}
              chosen={field.value}
              activeId={activeId}
              onSelect={setActiveId}
              onChange={field.onChange}
            />
          </TabsContent>
        ))}
      </Tabs>
    </SectionCard>
  );
}
