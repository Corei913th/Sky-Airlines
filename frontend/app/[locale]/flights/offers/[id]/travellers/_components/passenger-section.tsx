'use client';

import { useFormContext, useWatch } from 'react-hook-form';
import type { OfferPassengerSlot, PassengerProfile } from '@sky-airlines/contracts';
import type { BookingFormValues } from '../_lib/booking-form';
import { ageHint } from '../_lib/age-on';
import { slotLabel } from '../_lib/slot-label';
import { usePassengerFlow } from '../_lib/use-passenger-flow';
import { PassengerRow } from './passenger-row';
import { SectionCard } from './section-card';
import { TravellerCard } from './traveller-card';

type PassengerSectionProps = Readonly<{
  slots: OfferPassengerSlot[];
  profiles: PassengerProfile[];
  flightDate: string;
}>;

export function PassengerSection({ slots, profiles, flightDate }: PassengerSectionProps) {
  const { control } = useFormContext<BookingFormValues>();
  const passengers = useWatch({ control, name: 'passengers' });
  const { open, done, next, toggle, completed } = usePassengerFlow(slots, flightDate);

  return (
    <SectionCard step={1} title="Voyageurs" hint="Comme sur leur pièce d’identité.">
      <p role="status" className="mb-4 text-sm font-medium text-muted-foreground">
        {completed} voyageur{completed > 1 && 's'} sur {slots.length} complété{completed > 1 && 's'}
      </p>
      <ol className="grid gap-3">
        {slots.map((slot, index) => {
          const { firstName, lastName } = passengers[index];
          const named = `${firstName} ${lastName}`.trim();
          return (
            <PassengerRow
              key={slot.id}
              id={`passenger-${index}`}
              index={index}
              title={named || slotLabel(slot, index)}
              subtitle={named ? slotLabel(slot, index) : ageHint(slot)}
              complete={done[index]}
              open={open === index}
              onToggle={() => toggle(index)}
            >
              <TravellerCard
                index={index}
                slot={slot}
                profiles={profiles}
                flightDate={flightDate}
                last={index === slots.length - 1}
                onContinue={() => void next(index)}
              />
            </PassengerRow>
          );
        })}
      </ol>
    </SectionCard>
  );
}
