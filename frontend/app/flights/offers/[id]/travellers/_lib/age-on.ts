import type { OfferPassengerSlot } from '@sky-airlines/contracts';

const ADULT_MIN_AGE = 18;

/** Whole years between a `YYYY-MM-DD` birth date and another `YYYY-MM-DD` date. */
export function ageOn(dateOfBirth: string, date: string): number {
  const [by, bm, bd] = dateOfBirth.split('-').map(Number);
  const [y, m, d] = date.split('-').map(Number);
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
}

const ageText = (age: number) =>
  age === 0 ? 'moins d’un an' : `exactement ${age} ${age > 1 ? 'ans' : 'an'}`;

/** The French sentence explaining why this birth date does not fit the seat, or null when it does. */
export function ageProblem(slot: OfferPassengerSlot, dateOfBirth: string, flightDate: string) {
  const age = ageOn(dateOfBirth, flightDate);
  if (slot.type === 'adult') {
    return age >= ADULT_MIN_AGE ? null : 'Un adulte doit avoir 18 ans ou plus le jour du vol.';
  }
  if (age === slot.age) return null;
  const day = new Date(`${flightDate}T12:00:00`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
  });
  return `Cette personne doit avoir ${ageText(slot.age ?? 0)} le jour du vol (le ${day}) : vérifiez la date de naissance.`;
}

export function ageHint(slot: OfferPassengerSlot) {
  if (slot.type === 'adult') return '18 ans ou plus le jour du vol';
  return `Âge attendu le jour du vol : ${ageText(slot.age ?? 0).replace('exactement ', '')}`;
}
