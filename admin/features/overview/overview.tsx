'use client';

import { useTranslations } from 'next-intl';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import PageContainer from '@/components/layout/page-container';
import { Failed } from '@/components/states';
import { useOverview } from '@/hooks/queries/overview/use-overview';
import { OverviewGrid } from './overview-grid';
import { OverviewSkeleton } from './overview-skeleton';
import { PERIODS } from './revenue-tile';

export function Overview() {
  const t = useTranslations('overview');
  const [days, setDays] = useQueryState('days', parseAsStringLiteral(PERIODS).withDefault('7'));
  const { data, isError, refetch } = useOverview(days);

  return (
    <PageContainer pageTitle={t('title')} pageDescription={t('description')}>
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <OverviewSkeleton />}
      {data && <OverviewGrid overview={data} days={days} onDays={setDays} />}
    </PageContainer>
  );
}
