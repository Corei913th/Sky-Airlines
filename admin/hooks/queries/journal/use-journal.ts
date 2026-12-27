'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { JOURNAL } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useJournal(params: Parameters<typeof adminApi.journal>[0]) {
  return useQuery({
    queryKey: JOURNAL.list(params),
    queryFn: () => adminApi.journal(params),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
}
