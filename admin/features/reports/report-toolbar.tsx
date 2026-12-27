'use client';

import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Input } from '@/components/ui/input';
import { LoadingButton } from '@/components/ui/loading-button';
import { useExportReport } from '@/hooks/queries/reports/use-export-report';
import { useReportPeriod } from './use-report-period';

const DAYS = ['from', 'to'] as const;

export function ReportToolbar() {
  const t = useTranslations('reports');
  const { asked, period, setPeriod } = useReportPeriod();
  const download = useExportReport();

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-wrap gap-3">
        {DAYS.map((key) => (
          <label key={key} className="text-muted-foreground grid gap-1 text-xs">
            {t(key)}
            <Input
              type="date"
              className="text-foreground w-40"
              value={asked[key]}
              onChange={(event) => setPeriod({ [key]: event.target.value || null })}
            />
          </label>
        ))}
      </div>
      <LoadingButton
        loading={download.isPending}
        disabled={!period}
        onClick={() => period && download.mutate(period)}
      >
        <Icons.page />
        {t('export')}
      </LoadingButton>
    </div>
  );
}
