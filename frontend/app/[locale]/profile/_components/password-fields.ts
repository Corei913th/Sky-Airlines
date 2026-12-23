import { z } from 'zod';
import { changePasswordSchema } from '@sky-airlines/contracts';

export const passwordFormSchema = changePasswordSchema
  .and(z.object({ confirmPassword: z.string() }))
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: 'passwordMismatch',
    path: ['confirmPassword'],
  });
export type PasswordForm = z.infer<typeof passwordFormSchema>;

export const EMPTY: PasswordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

export const FIELDS = [
  {
    name: 'currentPassword',
    label: 'current',
    placeholder: 'currentExample',
    autoComplete: 'current-password',
  },
  {
    name: 'newPassword',
    label: 'new',
    placeholder: 'newExample',
    autoComplete: 'new-password',
    hint: 'newHint',
  },
  {
    name: 'confirmPassword',
    label: 'confirm',
    placeholder: 'confirmExample',
    autoComplete: 'new-password',
  },
] as const;
