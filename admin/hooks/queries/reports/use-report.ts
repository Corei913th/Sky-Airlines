'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { AdminReportQuery } from '@sky-airlines/contracts';
import { REPORTS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useReport(params: AdminReportQuery) {
  return useQuery({
    queryKey: REPORTS.summary(params),
    queryFn: () => adminApi.report(params),
    placeholderData: keepPreviousData,
  });
}
