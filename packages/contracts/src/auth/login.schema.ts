import { z } from 'zod';

/** An e-mail field: an empty one is asked for, not called invalid. */
export const emailField = z.email({
  error: (issue) => (issue.input ? 'emailInvalid' : 'emailRequired'),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'passwordRequired'),
});
export type LoginDto = z.infer<typeof loginSchema>;
