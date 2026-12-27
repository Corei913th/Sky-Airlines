import { z } from 'zod';

// The longest address a mail server accepts.
const EMAIL_MAX = 254;

/** An e-mail field: an empty one is asked for, not called invalid. */
export const emailField = z
  .email({ error: (issue) => (issue.input ? 'emailInvalid' : 'emailRequired') })
  .max(EMAIL_MAX, 'emailInvalid');

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'passwordRequired'),
});
export type LoginDto = z.infer<typeof loginSchema>;
