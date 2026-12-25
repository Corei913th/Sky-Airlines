'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';
import type { HandleTodoDto } from '@sky-airlines/contracts';
import { TODO } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

// The API's "still searching": the case cannot be closed yet.
const CONFLICT = 409;

export function useHandleTodo(bookingId: string) {
  const t = useTranslations();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: HandleTodoDto) => adminApi.handle(bookingId, dto),
    onSuccess: () => {
      toast.success(t('todo.handled'));
      return queryClient.invalidateQueries({ queryKey: TODO.list });
    },
    onError: (error) => {
      const tooEarly = isAxiosError(error) && error.response?.status === CONFLICT;
      toast.error(t(tooEarly ? 'todo.tooEarly' : 'common.actionFailed'));
    },
  });
}
