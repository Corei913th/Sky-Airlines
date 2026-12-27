'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { USERS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useSetActive(userId: string) {
  const t = useTranslations();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (active: boolean) => adminApi.setActive(userId, active),
    onSuccess: (_, active) => {
      toast.success(t(active ? 'customer.reopened' : 'customer.closed'));
      return queryClient.invalidateQueries({ queryKey: USERS.all });
    },
    onError: () => toast.error(t('common.actionFailed')),
  });
}
