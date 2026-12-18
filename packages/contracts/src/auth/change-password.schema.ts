import { z } from 'zod';
import { setPasswordSchema } from './set-password.schema';

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Le mot de passe actuel est requis.'),
    newPassword: setPasswordSchema.shape.password,
  })
  .refine((value) => value.newPassword !== value.currentPassword, {
    message: 'Le nouveau mot de passe doit être différent de l’actuel.',
    path: ['newPassword'],
  });
export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;

/** Machine-readable `error.data.code` values returned by `POST /auth/change-password`. */
export const ACCOUNT_ERROR = {
  WRONG_PASSWORD: 'WRONG_PASSWORD',
  NO_PASSWORD: 'NO_PASSWORD',
} as const;
