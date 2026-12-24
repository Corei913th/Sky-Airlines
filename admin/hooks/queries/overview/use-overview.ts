'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { OVERVIEW } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useOverview(days: string) {
  return useQuery({
    queryKey: OVERVIEW.period(days),
    queryFn: () => adminApi.overview(days),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
}
