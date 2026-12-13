import type { UserRole } from '@prisma/client';

/** Identity the JWT guard attaches to the request. */
export interface AuthUser {
  id: string;
  role: UserRole;
}
