'use client';

import { useQuery } from '@tanstack/react-query';
import { PAYMENTS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function usePayment(reference: string) {
  return useQuery({
    queryKey: PAYMENTS.detail(reference),
    queryFn: () => adminApi.payment(reference),
    refetchOnMount: 'always',
  });
}
