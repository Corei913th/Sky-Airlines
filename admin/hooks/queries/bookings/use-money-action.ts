'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

/** The answers of the API that staff can act on, by HTTP status. */
type Refusals = Partial<Record<number, string>>;

export function useMoneyAction<T>(
  action: (input: T) => Promise<unknown>,
  { done, refusals }: { done?: string; refusals: Refusals },
) {
  const t = useTranslations();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: action,
    onSuccess: () => {
      if (done) toast.success(t(done));
    },
    onError: (error) => {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      toast.error(t((status && refusals[status]) || 'common.actionFailed'));
    },
    // A booking, its payments and the to-handle list all change with the money.
    onSettled: () => queryClient.invalidateQueries(),
  });
}
