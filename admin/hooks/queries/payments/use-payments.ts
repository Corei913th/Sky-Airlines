'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { PAYMENTS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function usePayments(params: Parameters<typeof adminApi.payments>[0]) {
  return useQuery({
    queryKey: PAYMENTS.list(params),
    queryFn: () => adminApi.payments(params),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
}
