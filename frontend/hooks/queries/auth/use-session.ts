'use client';

import { useQuery } from '@tanstack/react-query';
import { UserRole, type User } from '@sky-airlines/contracts';
import { authService } from '@/lib/auth-service';
import { AUTH } from '@/constants/queries';

/**
 * Re-derives the session from the httpOnly refresh cookie — the in-memory access token
 * doesn't survive a page reload, so this is how `AuthProvider` recovers it on mount.
 */
async function bootstrapSession(): Promise<User | null> {
  if (!(await authService.refresh())) return null;
  const user = await authService.getMe();
  // The team is nobody here: in development both apps share the cookie of `localhost`.
  return user.role === UserRole.CLIENT ? user : null;
}

export function useSessionQuery() {
  return useQuery({
    queryKey: AUTH.getProfile,
    queryFn: bootstrapSession,
    retry: 2,
    staleTime: Infinity,
  });
}
