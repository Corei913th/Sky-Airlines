import { UnprocessableEntityException } from '@nestjs/common';
import type { OfferPassengerSlot } from '../../flights/domain/offer-detail';
import type { Traveller } from '../domain/booking';
import { ageOn } from './age-on';
import { BOOKING_ERROR, PassengerSlotType } from '@sky-airlines/contracts';

/**
 * Puts each traveller in a passenger slot of the offer. An adult slot takes a traveller of 18 or more; a child or infant
 * slot takes a traveller of exactly the age the search was priced with. Sorting both sides by age makes the pairing;
 * adults keep the order they were typed in, so a chosen seat stays theirs.
 *
 * @param slots The passenger slots of the offer.
 * @param travellers The people to book.
 * @param departureDate `YYYY-MM-DD` of the last flight: the date ages are counted on.
 * @returns The travellers, each with its slot.
 * @throws {UnprocessableEntityException} When the travellers do not fit the slots.
 */
export function assignTravellers<T extends Traveller>(
  slots: OfferPassengerSlot[],
  travellers: T[],
  departureDate: string,
): Array<{ slot: OfferPassengerSlot; traveller: T }> {
  const ages = travellers
    .map((traveller) => ({ traveller, age: ageOn(traveller.dateOfBirth, departureDate) }))
    .sort((a, b) => Math.min(b.age, 18) - Math.min(a.age, 18));
  const ordered = [...slots].sort((a, b) => slotAge(b) - slotAge(a));

  const fits =
    ages.length === ordered.length &&
    ordered.every((slot, i) =>
      slot.type === PassengerSlotType.ADULT ? ages[i].age >= 18 : ages[i].age === slot.age,
    );
  if (!fits) {
    const adults = slots.filter((s) => s.type === PassengerSlotType.ADULT).length;
    const children = slots.filter((s) => s.type !== PassengerSlotType.ADULT).map((s) => s.age);
    throw new UnprocessableEntityException({
      message: `Travellers do not match the offer: expected ${adults} adult(s) and children aged [${children.join(', ')}] on ${departureDate}`,
      data: { code: BOOKING_ERROR.TRAVELLERS_MISMATCH },
    });
  }
  return ordered.map((slot, i) => ({ slot, traveller: ages[i].traveller }));
}

// Adults first, then children and infants from the eldest.
const slotAge = (slot: OfferPassengerSlot): number =>
  slot.type === PassengerSlotType.ADULT ? Number.POSITIVE_INFINITY : (slot.age ?? 0);
