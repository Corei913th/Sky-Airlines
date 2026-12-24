import { INTL_LOCALES, pageLocale } from '@/lib/i18n/page-locale';
import type { TravellerTexts } from './traveller-texts';
import { PassengerSlotType, type OfferPassengerSlot } from '@sky-airlines/contracts';

const ADULT_MIN_AGE = 18;

/** Whole years between a `YYYY-MM-DD` birth date and another `YYYY-MM-DD` date. */
export function ageOn(dateOfBirth: string, date: string): number {
  const [by, bm, bd] = dateOfBirth.split('-').map(Number);
  const [y, m, d] = date.split('-').map(Number);
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
}

/** Why this birth date does not fit the seat (message key of `travellers` and its values), or null when it does. */
export function ageProblem(slot: OfferPassengerSlot, dateOfBirth: string, flightDate: string) {
  const age = ageOn(dateOfBirth, flightDate);
  if (slot.type === PassengerSlotType.ADULT) {
    return age >= ADULT_MIN_AGE ? null : ({ key: 'adultRule' } as const);
  }
  if (age === slot.age) return null;
  const day = new Date(`${flightDate}T12:00:00`).toLocaleDateString(INTL_LOCALES[pageLocale()], {
    day: 'numeric',
    month: 'long',
  });
  return { key: 'childRule', values: { age: slot.age ?? 0, day } } as const;
}

export function ageHint(t: TravellerTexts, slot: OfferPassengerSlot) {
  if (slot.type === PassengerSlotType.ADULT) return t('adultHint');
  return t('childHint', { age: slot.age ?? 0 });
}
