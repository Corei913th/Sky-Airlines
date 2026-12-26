'use client';

import { useTranslations } from 'next-intl';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import PageContainer from '@/components/layout/page-container';
import { Failed } from '@/components/states';
import { ListTable } from '@/features/listing/list-table';
import { useListParams } from '@/features/listing/use-list-params';
import { useBookings } from '@/hooks/queries/bookings/use-bookings';
import { BookingFilters } from './booking-filters';
import { useBookingFilters } from './use-booking-filters';
import { BookingStats } from './booking-stats';
import { useBookingColumns } from './booking-columns';
import { StatusTabs } from '@/features/listing/status-tabs';
import { BookingStatus } from '@sky-airlines/contracts';

export function BookingsListing() {
  const t = useTranslations('bookings');
  const columns = useBookingColumns();
  const { method: _method, ...params } = useListParams();
  const { filters } = useBookingFilters();
  const { data, isError, isPlaceholderData, refetch } = useBookings({ ...params, ...filters });

  return (
    <PageContainer pageTitle={t('title')} pageDescription={t('description')}>
      <BookingStats />
      <StatusTabs statuses={Object.values(BookingStatus)} labels="status" />
      <BookingFilters />
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <DataTableSkeleton columnCount={8} filterCount={1} />}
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
