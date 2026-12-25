'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { TODO } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useRecheckTodo(bookingId: string) {
  const t = useTranslations();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => adminApi.recheck(bookingId),
    onSuccess: () => toast.success(t('todo.rechecked')),
    onError: () => toast.error(t('common.actionFailed')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: TODO.list }),
  });
}
