import { z } from 'zod';

export const GENDERS = ['MALE', 'FEMALE'] as const;
export const TITLES = ['MR', 'MRS', 'MS', 'MISS', 'DR'] as const;
export type Gender = (typeof GENDERS)[number];
export type PassengerTitle = (typeof TITLES)[number];

// Duffel takes letters, spaces, hyphens and apostrophes, 20 characters at most: better to refuse here than when ordering.
const name = z
  .string()
  .trim()
  .regex(
    /^[\p{L} '-]{1,20}$/u,
    'Letters, spaces, hyphens and apostrophes only, 20 characters at most',
  );

const today = () => new Date().toISOString().slice(0, 10);
const dateOfBirth = z.iso
  .date()
  .refine((date) => date >= '1900-01-01' && date <= today(), 'Not a possible date of birth');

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
  .refine((changes) => Object.keys(changes).length > 0, 'At least one field is required');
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
