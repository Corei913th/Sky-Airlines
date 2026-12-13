import { registerSchema } from './register.schema';
import type { z } from 'zod';

export const forgotPasswordSchema = registerSchema.pick({ email: true });
export type ForgotPasswordDto = z.infer<typeof forgotPasswordSchema>;
