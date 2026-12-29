'use client';

import { PassengerSlotType, type OfferPassengerSlot } from '@sky-airlines/contracts';
import type { SeatedPassenger } from '../_components/seat-passengers';
import { useNamedPassengers } from './use-named-passengers';

/** Everyone who gets a seat of their own, numbered as in the travellers list. */
export function useSeatedPassengers(slots: OfferPassengerSlot[]): SeatedPassenger[] {
  // A lap infant has no seat.
  return useNamedPassengers(slots).filter(({ type }) => type !== PassengerSlotType.INFANT);
}
