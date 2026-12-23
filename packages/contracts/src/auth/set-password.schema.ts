import { z } from 'zod';

// bcrypt ignores everything after 72 bytes, and a character can take up to 4.
// TextEncoder (not Buffer) so this schema also runs unmodified in the browser.
export const setPasswordSchema = z.object({
  token: z.string().min(1, 'tokenMissing'),
  password: z
    .string()
    .min(8, 'passwordShort')
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      'passwordLong',
    ),
});
export type SetPasswordDto = z.infer<typeof setPasswordSchema>;
