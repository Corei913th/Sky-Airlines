'use client';

import { useWatch, type UseFormReturn } from 'react-hook-form';
import type { FlightOfferDetail, Money } from '@sky-airlines/contracts';
import { useOfferBaggage } from '@/hooks/queries/flights/use-offer-baggage';
import type { BookingFormValues } from './booking-form';
import { chosenBags } from './baggage-choice';
import { sortSlots } from './slot-label';

/** The chosen bags that are still sold: their prices, and what the booking request says about them. */
export function useChosenBaggage(offer: FlightOfferDetail, form: UseFormReturn<BookingFormValues>) {
  const { data, refetch } = useOfferBaggage(offer.id);
  const chosen = useWatch({ control: form.control, name: 'baggage' });
  const bags = chosenBags(data?.options ?? [], chosen);
  const slots = sortSlots(offer.passengers);

  return {
    prices: bags.flatMap(({ option, quantity }) => Array<Money>(quantity).fill(option.total)),
    baggage: bags.map(({ option, quantity }) => ({
      passenger: slots.findIndex((slot) => slot.id === option.passengerId),
      serviceId: option.serviceId,
      quantity,
    })),
    /** True when bags were chosen but the options are not there to price them. */
    unpriced: !data && chosen.length > 0,
    /** Forgets the choice and reads the options again, after one of the bags was refused. */
    reset() {
      form.setValue('baggage', []);
      void refetch();
    },
  };
}
