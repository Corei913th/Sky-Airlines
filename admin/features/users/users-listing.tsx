'use client';

import { useTranslations } from 'next-intl';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import PageContainer from '@/components/layout/page-container';
import { AccountStats } from './account-stats';
import { Failed } from '@/components/states';
import { ListTable } from '@/features/listing/list-table';
import { useListParams } from '@/features/listing/use-list-params';
import { useUsers } from '@/hooks/queries/users/use-users';
import { useUserColumns } from './user-columns';

export function UsersListing() {
  const t = useTranslations('users');
  const columns = useUserColumns();
  const { status: _status, method: _method, ...params } = useListParams();
  const { data, isError, isPlaceholderData, refetch } = useUsers(params);

  return (
    <PageContainer pageTitle={t('title')} pageDescription={t('description')}>
      <AccountStats />
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <DataTableSkeleton columnCount={6} filterCount={1} />}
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
