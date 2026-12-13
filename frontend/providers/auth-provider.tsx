'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '@sky-airlines/contracts';
import { registerAuthFailureHandler, setAccessToken } from '@/lib/api-client';
import { useSessionQuery } from '@/hooks/queries/auth/use-session';
import { useLogout } from '@/hooks/queries/auth/use-logout';
import { useToast } from '@/hooks/use-toast';
import { AUTH } from '@/constants/queries';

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

  // `clear()` would not re-render the header: the profile is set to null, everything else is dropped
  // so a later sign-in on the same device never shows stale data.
  const forgetSession = useCallback(() => {
    queryClient.setQueryData(AUTH.getProfile, null);
    queryClient.removeQueries({ predicate: (query) => query.queryKey !== AUTH.getProfile });
  }, [queryClient]);

  useEffect(() => {
    registerAuthFailureHandler(forgetSession);
  }, [forgetSession]);

  const logout = useCallback(async () => {
    try {
      await callLogout();
      toast.success('Vous êtes déconnecté. À bientôt !');
    } catch {
      // The server-side session may still be live; local state is cleared below regardless.
      toast.warning(
        'Vous êtes déconnecté sur cet appareil, mais le serveur ne l’a pas confirmé. Reconnectez-vous puis déconnectez-vous à nouveau pour fermer la session.',
      );
    } finally {
      setAccessToken(null);
      forgetSession();
    }
  }, [callLogout, forgetSession, toast]);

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
