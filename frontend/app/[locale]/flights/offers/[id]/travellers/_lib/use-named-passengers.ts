'use client';

import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';
import type { OfferPassengerSlot } from '@sky-airlines/contracts';
import type { BookingFormValues } from './booking-form';
import { slotLabel, sortSlots } from './slot-label';

/** Every traveller, numbered as in the travellers list and named once typed. */
export function useNamedPassengers(slots: OfferPassengerSlot[]) {
  const t = useTranslations('travellers');
  const { control } = useFormContext<BookingFormValues>();
  const typed = useWatch({ control, name: 'passengers' });
  return sortSlots(slots).map((slot, i) => {
    const name = `${typed[i].firstName} ${typed[i].lastName}`.trim();
    return { id: slot.id, type: slot.type, number: i + 1, name: name || slotLabel(t, slot, i) };
  });
}
