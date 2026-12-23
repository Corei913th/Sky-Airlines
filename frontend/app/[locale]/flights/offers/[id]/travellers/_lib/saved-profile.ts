import type { PassengerProfile } from '@sky-airlines/contracts';
import type { TravellerField } from '@/components/traveller/traveller-fields';
import type { TravellerValues } from './booking-form';

export function fromProfile(profile: PassengerProfile): TravellerValues {
  const { id, title, firstName, lastName, dateOfBirth, gender } = profile;
  const complete = Boolean(title && dateOfBirth && gender);
  return {
    profileId: id,
    locked: true,
    complete,
    title: title ?? undefined,
    firstName,
    lastName,
    dateOfBirth: dateOfBirth ?? undefined,
    gender: gender ?? undefined,
    save: false,
  };
}

/** The fields of a booking the profile already holds. */
export const heldFields = (profile: PassengerProfile): TravellerField[] => [
  'firstName',
  'lastName',
  ...(['title', 'dateOfBirth', 'gender'] as const).filter((field) => profile[field]),
];
