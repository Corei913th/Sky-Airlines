'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { NOTIFICATIONS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useChoices() {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: NOTIFICATIONS.choices,
    queryFn: adminApi.notificationChoices,
  });
  const save = useMutation({
    mutationFn: adminApi.chooseNotifications,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: NOTIFICATIONS.all });
      toast.success(t('notifications.saved'));
    },
    onError: () => toast.error(t('common.actionFailed')),
  });

  return { choices: query.data, save };
}
