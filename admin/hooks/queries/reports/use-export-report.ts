'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import type { AdminReportQuery } from '@sky-airlines/contracts';
import { adminApi } from '@/lib/admin-api';

async function download(params: AdminReportQuery) {
  const url = URL.createObjectURL(await adminApi.reportFile(params));
  const name = `report-${params.from}-${params.to}.csv`;
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}

export function useExportReport() {
  const t = useTranslations('common');

  return useMutation({
    mutationFn: download,
    onError: () => toast.error(t('actionFailed')),
  });
}
