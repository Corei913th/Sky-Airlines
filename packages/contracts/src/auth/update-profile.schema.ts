import { z } from 'zod';

export const nameField = (field: 'firstName' | 'lastName') =>
  z.string().trim().min(1, `${field}Empty`).max(50, `${field}Long`);

export const updateProfileSchema = z
  .object({
    firstName: nameField('firstName').optional(),
    lastName: nameField('lastName').optional(),
  })
  .refine((value) => value.firstName !== undefined || value.lastName !== undefined, {
    message: 'nameRequired',
  });
export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
