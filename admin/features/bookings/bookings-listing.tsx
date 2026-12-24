'use client';

import { useTranslations } from 'next-intl';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import PageContainer from '@/components/layout/page-container';
import { Failed } from '@/components/states';
import { ListTable } from '@/features/listing/list-table';
import { useListParams } from '@/features/listing/use-list-params';
import { useBookings } from '@/hooks/queries/bookings/use-bookings';
import { useBookingColumns } from './booking-columns';

export function BookingsListing() {
  const t = useTranslations('bookings');
  const columns = useBookingColumns();
  const params = useListParams();
  const { data, isError, isPlaceholderData, refetch } = useBookings(params);

  return (
    <PageContainer pageTitle={t('title')} pageDescription={t('description')}>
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
