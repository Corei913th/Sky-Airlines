'use client';

import { useQuery } from '@tanstack/react-query';
import { SESSION } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';
import { refreshAccessToken } from '@/lib/api-client';
import { isStaff } from '@/lib/session';

/** The signed-in staff member; `null` when nobody is, or when the account is a customer's. */
export function useSession() {
  return useQuery({
    queryKey: SESSION.current,
    queryFn: async () => {
      if (!(await refreshAccessToken())) return null;
      const user = await adminApi.me();
      return isStaff(user) ? user : null;
    },
    staleTime: Infinity,
  });
}
