'use client';

import type { AdminReportQuery } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { Failed, Loading } from '@/components/states';
import { useReport } from '@/hooks/queries/reports/use-report';
import { FunnelCard } from './funnel-card';
import { MethodsCard } from './methods-card';
import { MoneyCards } from './money-cards';
import { RankCard } from './rank-card';

export function ReportView({ period }: Readonly<{ period: AdminReportQuery }>) {
  const t = useTranslations('reports');
  const { data, isError, refetch } = useReport(period);

  if (isError) return <Failed onRetry={refetch} />;
  if (!data) return <Loading />;
  return (
    <>
      <MoneyCards report={data} />
      <h2 className="pt-4 text-lg font-semibold">{t('sales')}</h2>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <RankCard title={t('destinations')} rows={data.destinations} />
        <RankCard title={t('airlines')} rows={data.airlines} />
      </div>
      <h2 className="pt-4 text-lg font-semibold">{t('payments')}</h2>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <FunnelCard funnel={data.funnel} />
        <MethodsCard methods={data.methods} />
      </div>
    </>
  );
}
