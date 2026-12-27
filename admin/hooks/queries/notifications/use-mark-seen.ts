'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { NOTIFICATIONS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useMarkSeen() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminApi.notificationsSeen,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS.list }),
  });
}
