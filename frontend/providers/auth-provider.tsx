'use client';

import { useTranslations } from 'next-intl';
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '@sky-airlines/contracts';
import { registerAuthFailureHandler, setAccessToken } from '@/lib/api-client';
import { useSessionQuery } from '@/hooks/queries/auth/use-session';
import { useLogout } from '@/hooks/queries/auth/use-logout';
import { useToast } from '@/hooks/use-toast';
import { AUTH, PUBLIC_QUERIES } from '@/constants/queries';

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
  const t = useTranslations('session');
  const { data: user, isLoading } = useSessionQuery();
  const { mutateAsync: callLogout } = useLogout();

  // `clear()` would not re-render the header: the profile is set to null, everything personal is
  // dropped so a later sign-in on the same device never shows stale data. Public data stays: removing
  // a search in flight leaves its screen loading for ever.
  const forgetSession = useCallback(() => {
    queryClient.setQueryData(AUTH.getProfile, null);
    queryClient.removeQueries({
      predicate: (query) =>
        query.queryKey !== AUTH.getProfile && !PUBLIC_QUERIES.includes(query.queryKey[0]),
    });
  }, [queryClient]);

  useEffect(() => {
    registerAuthFailureHandler(forgetSession);
  }, [forgetSession]);

  const logout = useCallback(async () => {
    try {
      await callLogout();
      toast.success(t('signedOut'));
    } catch {
      // The server-side session may still be live; local state is cleared below regardless.
      toast.warning(t('localOnly'));
    } finally {
      setAccessToken(null);
      forgetSession();
    }
  }, [callLogout, forgetSession, toast, t]);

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
