'use client';

import { useWatch, type UseFormReturn } from 'react-hook-form';
import type { FlightOfferDetail } from '@sky-airlines/contracts';
import { useSeatMaps } from '@/hooks/queries/flights/use-seat-maps';
import { addMoney } from '@/lib/add-money';
import type { BookingFormValues } from './booking-form';
import { chosenOptions } from './seat-choice';
import { sortSlots } from './slot-label';

/** The chosen seats that still exist: their total, and what the booking request says about them. */
export function useChosenSeats(offer: FlightOfferDetail, form: UseFormReturn<BookingFormValues>) {
  const { data: maps = [], refetch } = useSeatMaps(offer.id);
  const chosen = useWatch({ control: form.control, name: 'seats' }) ?? [];
  const options = chosenOptions(maps, chosen);
  const slots = sortSlots(offer.passengers);

  return {
    total: addMoney(
      offer.total,
      options.map((option) => option.total),
    ),
    seats: options.map((option) => ({
      passenger: slots.findIndex((slot) => slot.id === option.passengerId),
      serviceId: option.serviceId,
    })),
    /** Forgets the choice and reads the maps again, after one of the seats was taken. */
    reset() {
      form.setValue('seats', []);
      void refetch();
    },
  };
}
