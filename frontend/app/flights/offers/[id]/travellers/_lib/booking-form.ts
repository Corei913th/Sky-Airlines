import type {
  CreateBookingDto,
  CreatePassengerDto,
  Gender,
  Money,
  PassengerProfile,
  PassengerTitle,
} from '@sky-airlines/contracts';
import { countryOf } from './countries';

export interface TravellerValues {
  /** Saved profile this card was filled from. */
  profileId?: string;
  /** True while the profile's values are shown read-only, so the profile itself is sent. */
  locked: boolean;
  title?: PassengerTitle;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  gender?: Gender;
  save: boolean;
}

export interface BookingFormValues {
  passengers: TravellerValues[];
  email: string;
  countryIso: string;
  /** National number as typed, without the dial code. */
  phone: string;
}

// Spaces, dots and dashes people type between the digits of a number.
const PHONE_SEPARATORS = /[\s.-]/g;
// The trunk prefix used when dialling inside a country, not part of the international number.
const TRUNK_ZERO = /^0/;

export const emptyTraveller = (): TravellerValues => ({
  locked: false,
  firstName: '',
  lastName: '',
  save: false,
});

export const toE164 = (countryIso: string, national: string) =>
  `+${countryOf(countryIso).dial}${national.replace(PHONE_SEPARATORS, '').replace(TRUNK_ZERO, '')}`;

export function fromProfile(profile: PassengerProfile): TravellerValues {
  const { id, title, firstName, lastName, dateOfBirth, gender } = profile;
  const complete = Boolean(title && dateOfBirth && gender);
  return {
    profileId: id,
    locked: complete,
    title: title ?? undefined,
    firstName,
    lastName,
    dateOfBirth: dateOfBirth ?? undefined,
    gender: gender ?? undefined,
    save: false,
  };
}

export const missingFields = ({ title, dateOfBirth, gender }: PassengerProfile) =>
  [
    title ? null : 'civilité',
    dateOfBirth ? null : 'date de naissance',
    gender ? null : 'sexe',
  ].filter((name) => name !== null);

export function toBookingDto(
  values: BookingFormValues,
  offerId: string,
  expectedTotal: Money,
): CreateBookingDto {
  return {
    offerId,
    expectedTotal,
    contact: { email: values.email.trim(), phone: toE164(values.countryIso, values.phone) },
    passengers: values.passengers.map((p) =>
      p.profileId && p.locked
        ? { profileId: p.profileId }
        : {
            title: p.title,
            firstName: p.firstName.trim(),
            lastName: p.lastName.trim(),
            dateOfBirth: p.dateOfBirth,
            gender: p.gender,
          },
    ) as CreateBookingDto['passengers'],
  };
}

export const travellersToSave = (values: BookingFormValues): CreatePassengerDto[] =>
  values.passengers
    .filter((p) => p.save && !p.profileId)
    .map(({ title, firstName, lastName, dateOfBirth, gender }) => ({
      title,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      dateOfBirth,
      gender,
    }));
