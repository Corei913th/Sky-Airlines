import type { TravellerTexts } from './traveller-texts';
import { PassengerSlotType, type OfferPassengerSlot } from '@sky-airlines/contracts';

/** Adults first, then children and babies from the oldest to the youngest. */
export const sortSlots = (slots: OfferPassengerSlot[]) =>
  [...slots].sort(
    (a, b) =>
      Number(b.type === PassengerSlotType.ADULT) - Number(a.type === PassengerSlotType.ADULT) ||
      (b.age ?? 0) - (a.age ?? 0),
  );

export function slotLabel(t: TravellerTexts, slot: OfferPassengerSlot, index: number) {
  const age = slot.age ?? 0;
  const kind =
    slot.type === PassengerSlotType.ADULT
      ? t('adult')
      : t(slot.type === PassengerSlotType.CHILD ? 'child' : 'infant', { age });
  return t('slot', { number: index + 1, kind });
}
