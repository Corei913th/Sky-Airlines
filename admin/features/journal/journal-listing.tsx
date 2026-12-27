'use client';

import { useTranslations } from 'next-intl';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import PageContainer from '@/components/layout/page-container';
import { Failed } from '@/components/states';
import { ListTable } from '@/features/listing/list-table';
import { useListParams } from '@/features/listing/use-list-params';
import { useJournal } from '@/hooks/queries/journal/use-journal';
import { useJournalColumns } from './journal-columns';

export function JournalListing() {
  const t = useTranslations('journal');
  const columns = useJournalColumns();
  const { page, perPage, q } = useListParams();
  const { data, isError, isPlaceholderData, refetch } = useJournal({ page, perPage, q });

  return (
    <PageContainer pageTitle={t('title')} pageDescription={t('description')}>
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <DataTableSkeleton columnCount={5} filterCount={1} />}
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
