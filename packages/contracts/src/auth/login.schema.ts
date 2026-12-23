import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email('emailInvalid'),
  password: z.string().min(1, 'passwordRequired'),
});
export type LoginDto = z.infer<typeof loginSchema>;
