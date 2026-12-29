import { z } from 'zod';

/** As airlines ask for it. */
export const Gender = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
} as const;
export type Gender = (typeof Gender)[keyof typeof Gender];
export const GENDERS = [Gender.MALE, Gender.FEMALE] as const;
export const TITLES = ['MR', 'MRS', 'MS', 'MISS', 'DR'] as const;
export type PassengerTitle = (typeof TITLES)[number];

// Latin letters (accents included), spaces, hyphens and apostrophes, 20 at most, one letter at least: what a ticket can carry.
export const TRAVELLER_NAME_REGEX = /^(?=.*[A-Za-zÀ-ÖØ-öø-ſ])[A-Za-zÀ-ÖØ-öø-ſ '-]{1,20}$/;

const name = z.string().trim().regex(TRAVELLER_NAME_REGEX, 'travellerName');

const today = () => new Date().toISOString().slice(0, 10);
const dateOfBirth = z.iso
  .date()
  .refine((date) => date >= '1900-01-01' && date <= today(), 'birthDate');

export const createPassengerSchema = z.object({
  firstName: name,
  lastName: name,
  dateOfBirth: dateOfBirth.optional(),
  gender: z.enum(GENDERS).optional(),
  title: z.enum(TITLES).optional(),
});
export type CreatePassengerDto = z.infer<typeof createPassengerSchema>;

export const updatePassengerSchema = createPassengerSchema
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'nothingToChange');
export type UpdatePassengerDto = z.infer<typeof updatePassengerSchema>;

/** A saved traveller profile as returned by `/passengers`. */
export interface PassengerProfile {
  id: string;
  firstName: string;
  lastName: string;
  /** `YYYY-MM-DD`: a calendar date, with no time and no time zone. */
  dateOfBirth: string | null;
  gender: Gender | null;
  title: PassengerTitle | null;
  createdAt: string;
  updatedAt: string;
}
