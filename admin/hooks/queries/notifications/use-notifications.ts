'use client';

import { useQuery } from '@tanstack/react-query';
import { NOTIFICATIONS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useNotifications() {
  return useQuery({
    queryKey: NOTIFICATIONS.list,
    queryFn: adminApi.notifications,
    refetchOnMount: 'always',
    // The bell must notice news without a reload.
    refetchInterval: 60_000,
  });
}
