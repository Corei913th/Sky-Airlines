import type { OfferPassengerSlot } from '@sky-airlines/contracts';

/** Adults first, then children and babies from the oldest to the youngest. */
export const sortSlots = (slots: OfferPassengerSlot[]) =>
  [...slots].sort(
    (a, b) =>
      Number(b.type === 'adult') - Number(a.type === 'adult') || (b.age ?? 0) - (a.age ?? 0),
  );

function ageLabel(age: number) {
  if (age === 0) return 'moins d’un an';
  return `${age} ${age > 1 ? 'ans' : 'an'}`;
}

export function slotLabel(slot: OfferPassengerSlot, index: number) {
  const kind =
    slot.type === 'adult'
      ? 'Adulte'
      : `${slot.type === 'child' ? 'Enfant' : 'Bébé'}, ${ageLabel(slot.age ?? 0)}`;
  return `Voyageur ${index + 1} · ${kind}`;
}
