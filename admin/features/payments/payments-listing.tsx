'use client';

import { useTranslations } from 'next-intl';
import { PaymentAttemptStatus } from '@sky-airlines/contracts';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import PageContainer from '@/components/layout/page-container';
import { Failed } from '@/components/states';
import { ListTable } from '@/features/listing/list-table';
import { StatusTabs } from '@/features/listing/status-tabs';
import { useListParams } from '@/features/listing/use-list-params';
import { usePayments } from '@/hooks/queries/payments/use-payments';
import { MismatchToggle } from './mismatch-toggle';
import { useMismatch } from './use-mismatch';
import { PaymentStats } from './payment-stats';
import { usePaymentColumns } from './payment-columns';

export function PaymentsListing() {
  const t = useTranslations('payments');
  const columns = usePaymentColumns();
  const params = useListParams();
  const [{ mismatch }] = useMismatch();
  const { data, isError, isPlaceholderData, refetch } = usePayments({
    ...params,
    mismatch: mismatch ?? undefined,
  });

  return (
    <PageContainer pageTitle={t('title')} pageDescription={t('description')}>
      <PaymentStats />
      <StatusTabs statuses={Object.values(PaymentAttemptStatus)} labels="attempt" />
      <MismatchToggle />
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <DataTableSkeleton columnCount={8} filterCount={2} />}
      {data && (
        <ListTable
          columns={columns}
          rows={data.items}
          total={data.total}
          perPage={params.perPage}
          stale={isPlaceholderData}
        />
      )}
    </PageContainer>
  );
}
