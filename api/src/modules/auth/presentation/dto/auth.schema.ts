import { z } from 'zod';

export const registerSchema = z.object({
  email: z.email(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
});
export type RegisterDto = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = registerSchema.pick({ email: true });
export type ForgotPasswordDto = z.infer<typeof forgotPasswordSchema>;

// bcrypt ignores everything after 72 bytes, and a character can take up to 4.
export const setPasswordSchema = z.object({
  token: z.string().min(1),
  password: z
    .string()
    .min(8)
    .refine((value) => Buffer.byteLength(value) <= 72, 'Password must be at most 72 bytes'),
});
export type SetPasswordDto = z.infer<typeof setPasswordSchema>;
