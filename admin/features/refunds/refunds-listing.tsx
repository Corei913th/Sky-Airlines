'use client';

import { useTranslations } from 'next-intl';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import PageContainer from '@/components/layout/page-container';
import { Failed } from '@/components/states';
import { ListTable } from '@/features/listing/list-table';
import { useListParams } from '@/features/listing/use-list-params';
import { useRefunds } from '@/hooks/queries/refunds/use-refunds';
import { useRefundColumns } from './refund-columns';

export function RefundsListing() {
  const t = useTranslations('refunds');
  const columns = useRefundColumns();
  const { page, perPage, q } = useListParams();
  const { data, isError, isPlaceholderData, refetch } = useRefunds({ page, perPage, q });

  return (
    <PageContainer pageTitle={t('pageTitle')} pageDescription={t('pageText')}>
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <DataTableSkeleton columnCount={7} filterCount={1} />}
      {data && (
        <ListTable
          columns={columns}
          rows={data.items}
          total={data.total}
          perPage={perPage}
          stale={isPlaceholderData}
        />
      )}
    </PageContainer>
  );
}
