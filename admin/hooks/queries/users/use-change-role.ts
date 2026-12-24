'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import type { UserRole } from '@sky-airlines/contracts';
import { USERS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useChangeRole(userId: string) {
  const t = useTranslations();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (role: UserRole) => adminApi.setRole(userId, role),
    onSuccess: () => {
      toast.success(t('users.changed'));
      return queryClient.invalidateQueries({ queryKey: USERS.all });
    },
    onError: () => toast.error(t('common.actionFailed')),
  });
}
