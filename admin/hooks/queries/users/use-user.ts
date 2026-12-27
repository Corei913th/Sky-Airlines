'use client';

import { useQuery } from '@tanstack/react-query';
import { USERS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useUser(id: string) {
  return useQuery({ queryKey: USERS.detail(id), queryFn: () => adminApi.user(id) });
}
