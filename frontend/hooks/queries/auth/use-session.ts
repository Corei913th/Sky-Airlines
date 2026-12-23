'use client';

import { useQuery } from '@tanstack/react-query';
import type { User } from '@sky-airlines/contracts';
import { setAccessToken } from '@/lib/api-client';
import { authService } from '@/lib/auth-service';
import { AUTH } from '@/constants/queries';

/**
 * Re-derives the session from the httpOnly refresh cookie — the in-memory access token
 * doesn't survive a page reload, so this is how `AuthProvider` recovers it on mount.
 */
async function bootstrapSession(): Promise<User | null> {
  const token = await authService.refresh();
  if (!token) return null;

  try {
    return await authService.getMe();
  } catch {
    setAccessToken(null);
    return null;
  }
}

export function useSessionQuery() {
  return useQuery({
    queryKey: AUTH.getProfile,
    queryFn: bootstrapSession,
    retry: false,
    staleTime: Infinity,
  });
}
