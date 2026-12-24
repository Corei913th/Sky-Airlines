'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { USERS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useUsers(params: Parameters<typeof adminApi.users>[0]) {
  return useQuery({
    queryKey: USERS.list(params),
    queryFn: () => adminApi.users(params),
    placeholderData: keepPreviousData,
  });
}
