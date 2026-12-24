'use client';

import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';
import { PassengerSlotType, type OfferPassengerSlot } from '@sky-airlines/contracts';
import type { SeatedPassenger } from '../_components/seat-passengers';
import type { BookingFormValues } from './booking-form';
import { slotLabel, sortSlots } from './slot-label';

/** Everyone who gets a seat of their own, numbered as in the travellers list. */
export function useSeatedPassengers(slots: OfferPassengerSlot[]): SeatedPassenger[] {
  const t = useTranslations('travellers');
  const { control } = useFormContext<BookingFormValues>();
  const typed = useWatch({ control, name: 'passengers' });
  return sortSlots(slots).flatMap((slot, i) => {
    // A lap infant has no seat.
    if (slot.type === PassengerSlotType.INFANT) return [];
    const name = `${typed[i].firstName} ${typed[i].lastName}`.trim();
    return [{ id: slot.id, number: i + 1, name: name || slotLabel(t, slot, i) }];
  });
}
