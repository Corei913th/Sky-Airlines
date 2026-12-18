import { z } from 'zod';
import { changePasswordSchema } from '@sky-airlines/contracts';

export const passwordFormSchema = changePasswordSchema
  .and(z.object({ confirmPassword: z.string() }))
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas.',
    path: ['confirmPassword'],
  });
export type PasswordForm = z.infer<typeof passwordFormSchema>;

export const EMPTY: PasswordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

export const FIELDS = [
  {
    name: 'currentPassword',
    label: 'Mot de passe actuel',
    placeholder: 'Votre mot de passe actuel',
    autoComplete: 'current-password',
  },
  {
    name: 'newPassword',
    label: 'Nouveau mot de passe',
    placeholder: 'Au moins 8 caractères',
    autoComplete: 'new-password',
    hint: '8 caractères minimum',
  },
  {
    name: 'confirmPassword',
    label: 'Confirmer le nouveau mot de passe',
    placeholder: 'Retapez le nouveau mot de passe',
    autoComplete: 'new-password',
  },
] as const;
