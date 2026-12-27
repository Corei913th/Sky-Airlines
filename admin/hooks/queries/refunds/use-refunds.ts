'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { REFUNDS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useRefunds(params: Parameters<typeof adminApi.refunds>[0]) {
  return useQuery({
    queryKey: REFUNDS.list(params),
    queryFn: () => adminApi.refunds(params),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
}
