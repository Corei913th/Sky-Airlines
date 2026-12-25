'use client';

import { useQuery } from '@tanstack/react-query';
import { TODO } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useTodos() {
  return useQuery({
    queryKey: TODO.list,
    queryFn: adminApi.todo,
    refetchOnMount: 'always',
    // The bell must notice a new case without a reload.
    refetchInterval: 60_000,
  });
}
