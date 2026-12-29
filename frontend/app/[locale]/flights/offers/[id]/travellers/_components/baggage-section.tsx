'use client';

import { useTranslations } from 'next-intl';
import { useController, useFormContext } from 'react-hook-form';
import { PassengerSlotType, type FlightOfferDetail } from '@sky-airlines/contracts';
import { useOfferBaggage } from '@/hooks/queries/flights/use-offer-baggage';
import { hasBaggage } from '../_lib/baggage-choice';
import type { BookingFormValues } from '../_lib/booking-form';
import { useNamedPassengers } from '../_lib/use-named-passengers';
import { BaggageTraveller } from './baggage-traveller';
import { SectionCard } from './section-card';

export function BaggageSection({ offer }: Readonly<{ offer: FlightOfferDetail }>) {
  const { data } = useOfferBaggage(offer.id);
  const { control } = useFormContext<BookingFormValues>();
  const { field } = useController({ control, name: 'baggage' });
  const passengers = useNamedPassengers(offer.passengers);
  const t = useTranslations('baggage');
  if (!data || !hasBaggage(data)) return null;

  const segments = offer.slices.flatMap((slice) => slice.segments);
  const travellers = passengers.map((passenger) => ({
    passenger,
    included: data.included.filter((bag) => bag.passengerId === passenger.id),
    options: data.options.filter((option) => option.passengerId === passenger.id),
  }));

  return (
    <SectionCard step={3} title={t('title')} hint={t('hint')}>
      <ul className="grid gap-3">
        {travellers
          // A lap infant is listed only when the airline says something about their bags.
          .filter(
            ({ passenger, included, options }) =>
              passenger.type !== PassengerSlotType.INFANT || included.length || options.length,
          )
          .map((traveller) => (
            <BaggageTraveller
              key={traveller.passenger.id}
              {...traveller}
              segments={segments}
              chosen={field.value}
              onChange={field.onChange}
            />
          ))}
      </ul>
    </SectionCard>
  );
}
