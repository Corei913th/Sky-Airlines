import { z } from 'zod';

// bcrypt ignores everything after 72 bytes, and a character can take up to 4.
// TextEncoder (not Buffer) so this schema also runs unmodified in the browser.
export const setPasswordSchema = z.object({
  token: z.string().min(1, 'Jeton manquant.'),
  password: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères.')
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      'Le mot de passe est trop long.',
    ),
});
export type SetPasswordDto = z.infer<typeof setPasswordSchema>;
