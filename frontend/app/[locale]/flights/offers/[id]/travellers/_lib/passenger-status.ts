import { TRAVELLER_NAME_REGEX, type OfferPassengerSlot } from '@sky-airlines/contracts';
import { isPossibleBirthDate } from '@/components/traveller/is-possible-birth-date';
import { ageProblem } from './age-on';
import type { TravellerValues } from './booking-form';

/** True when the card holds everything the airline needs and nothing the age rule refuses. */
export function isComplete(
  traveller: TravellerValues,
  slot: OfferPassengerSlot,
  flightDate: string,
) {
  const { firstName, lastName, title, gender, dateOfBirth } = traveller;
  return Boolean(
    TRAVELLER_NAME_REGEX.test(firstName) &&
    TRAVELLER_NAME_REGEX.test(lastName) &&
    title &&
    gender &&
    dateOfBirth &&
    isPossibleBirthDate(dateOfBirth) &&
    !ageProblem(slot, dateOfBirth, flightDate),
  );
}
