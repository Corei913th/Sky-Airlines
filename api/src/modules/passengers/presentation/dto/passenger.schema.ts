import { z } from 'zod';
import { GENDERS, TITLES } from '../../domain/passenger-profile';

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
