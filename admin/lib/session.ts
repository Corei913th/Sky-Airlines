'use client';

import { useQuery } from '@tanstack/react-query';
import { UserRole, type User } from '@sky-airlines/contracts';
import { adminApi } from './admin-api';
import { apiClient, refreshAccessToken, setAccessToken } from './api-client';

export const SESSION_KEY = ['session'];

export const isStaff = (user: User) => user.role !== UserRole.CLIENT;

/** The signed-in staff member; `null` when nobody is, or when the account is a customer's. */
export function useSession() {
  return useQuery({
    queryKey: SESSION_KEY,
    queryFn: async () => {
      if (!(await refreshAccessToken())) return null;
      const user = await adminApi.me();
      return isStaff(user) ? user : null;
    },
    staleTime: Infinity,
  });
}

export async function signOut() {
  await apiClient.post('/auth/logout').catch(() => undefined);
  setAccessToken(null);
  window.location.assign('/login');
}
