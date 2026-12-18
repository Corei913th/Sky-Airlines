import { z } from 'zod';

const name = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} ne peut pas être vide.`)
    .max(50, `${label} est trop long (50 caractères au maximum).`);

export const updateProfileSchema = z
  .object({ firstName: name('Le prénom').optional(), lastName: name('Le nom').optional() })
  .refine((value) => value.firstName !== undefined || value.lastName !== undefined, {
    message: 'Indiquez un prénom ou un nom.',
  });
export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
