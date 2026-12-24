'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { parseAsInteger, useQueryStates, parseAsString } from 'nuqs';
import { Pager } from '@/components/pager';
import { Empty, Failed, Loading } from '@/components/states';
import { Input } from '@/components/ui/input';
import { adminApi } from '@/lib/admin-api';
import { BookingsTable } from './bookings-table';

const STATUSES = ['PENDING', 'CONFIRMING', 'CONFIRMED', 'FAILED', 'CANCELLED', 'EXPIRED'] as const;

export function BookingsList() {
  const t = useTranslations();
  const [filters, setFilters] = useQueryStates({
    page: parseAsInteger.withDefault(1),
    q: parseAsString.withDefault(''),
    status: parseAsString.withDefault(''),
  });
  const params = {
    page: filters.page,
    q: filters.q || undefined,
    status: filters.status || undefined,
  };
  const { data, isError, refetch } = useQuery({
    queryKey: ['bookings', params],
    queryFn: () => adminApi.bookings(params),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <h1 className="font-heading text-2xl font-bold">{t('bookings.title')}</h1>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          type="search"
          className="sm:max-w-sm"
          aria-label={t('bookings.search')}
          placeholder={t('bookings.search')}
          value={filters.q}
          onChange={(e) => setFilters({ q: e.target.value, page: 1 })}
        />
        <select
          aria-label={t('bookings.status')}
          className="h-12 rounded-lg border bg-background px-3"
          value={filters.status}
          onChange={(e) => setFilters({ status: e.target.value, page: 1 })}
        >
          <option value="">{t('bookings.allStatuses')}</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {t(`status.${status}`)}
            </option>
          ))}
        </select>
      </div>
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <Loading />}
      {data && data.items.length === 0 && <Empty text={t('bookings.empty')} />}
      {data && data.items.length > 0 && (
        <>
          <BookingsTable rows={data.items} />
          <Pager {...data} page={filters.page} onPage={(page) => setFilters({ page })} />
        </>
      )}
    </>
  );
}
