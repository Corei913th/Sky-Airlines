import type { TravellerTexts } from './traveller-texts';
import type { OfferPassengerSlot } from '@sky-airlines/contracts';

/** Adults first, then children and babies from the oldest to the youngest. */
export const sortSlots = (slots: OfferPassengerSlot[]) =>
  [...slots].sort(
    (a, b) =>
      Number(b.type === 'adult') - Number(a.type === 'adult') || (b.age ?? 0) - (a.age ?? 0),
  );

export function slotLabel(t: TravellerTexts, slot: OfferPassengerSlot, index: number) {
  const age = slot.age ?? 0;
  const kind =
    slot.type === 'adult' ? t('adult') : t(slot.type === 'child' ? 'child' : 'infant', { age });
  return t('slot', { number: index + 1, kind });
}
