'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '@sky-airlines/contracts';
import { registerAuthFailureHandler, setAccessToken } from '@/lib/api-client';
import { useSessionQuery } from '@/hooks/queries/auth/use-session';
import { useLogout } from '@/hooks/queries/auth/use-logout';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';

interface AuthContextType {
  user: User | null;
  isConnected: boolean;
  isLoadingProfile: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { data: user, isLoading } = useSessionQuery();
  const { mutateAsync: callLogout } = useLogout();

  useEffect(() => {
    // A failed silent refresh means the session is gone server-side too — drop every cached
    // query, not just the profile, so a later sign-in on the same device never shows stale data.
    registerAuthFailureHandler(() => queryClient.clear());
  }, [queryClient]);

  const logout = useCallback(async () => {
    try {
      await callLogout();
    } catch (error) {
      // The server-side session may still be live (network error, etc.) — local state is cleared
      // regardless below, but the user should know the server might not have seen the logout.
      toast.error(getFriendlyErrorMessage(error, 'La déconnexion côté serveur a échoué.'));
    } finally {
      setAccessToken(null);
      queryClient.clear();
    }
  }, [callLogout, queryClient, toast]);

  const value = useMemo<AuthContextType>(
    () => ({
      user: user ?? null,
      isConnected: !!user,
      isLoadingProfile: isLoading,
      logout,
    }),
    [user, isLoading, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext must be used within an AuthProvider');
  return context;
}
