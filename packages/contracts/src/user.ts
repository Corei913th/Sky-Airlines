import { z } from 'zod';

/**
 * Mirrors Prisma's `UserRole` enum (api/prisma/schema.prisma) — this package cannot import
 * `@prisma/client`, so keep the values in sync by hand if the Prisma enum ever changes.
 */
export const UserRole = { CLIENT: 'CLIENT', ADMIN: 'ADMIN', SUPER_ADMIN: 'SUPER_ADMIN' } as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const userResponseSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  emailVerified: z.boolean(),
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  role: z.enum(UserRole),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type User = z.infer<typeof userResponseSchema>;
