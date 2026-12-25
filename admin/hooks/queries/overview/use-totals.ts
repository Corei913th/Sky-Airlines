'use client';

import { useQuery } from '@tanstack/react-query';
import { TOTALS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useTotals() {
  return useQuery({
    queryKey: TOTALS.all,
    queryFn: adminApi.totals,
    refetchOnMount: 'always',
  });
}
