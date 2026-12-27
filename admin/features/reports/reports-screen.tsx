'use client';

import { useTranslations } from 'next-intl';
import PageContainer from '@/components/layout/page-container';
import { ReportToolbar } from './report-toolbar';
import { ReportView } from './report-view';
import { useReportPeriod } from './use-report-period';

export function ReportsScreen() {
  const t = useTranslations('reports');
  const { period } = useReportPeriod();

  return (
    <PageContainer pageTitle={t('title')} pageDescription={t('description')}>
      <div className="space-y-4">
        <ReportToolbar />
        {period ? (
          <ReportView period={period} />
        ) : (
          <p className="text-destructive text-sm">{t('badPeriod')}</p>
        )}
      </div>
    </PageContainer>
  );
}
