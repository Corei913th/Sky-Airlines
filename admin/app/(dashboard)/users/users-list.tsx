'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import { Pager } from '@/components/pager';
import { Empty, Failed, Loading } from '@/components/states';
import { Input } from '@/components/ui/input';
import { adminApi } from '@/lib/admin-api';
import { UsersTable } from './users-table';

export function UsersList() {
  const t = useTranslations('users');
  const [filters, setFilters] = useQueryStates({
    page: parseAsInteger.withDefault(1),
    q: parseAsString.withDefault(''),
  });
  const params = { page: filters.page, q: filters.q || undefined };
  const { data, isError, refetch } = useQuery({
    queryKey: ['users', params],
    queryFn: () => adminApi.users(params),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <h1 className="font-heading text-2xl font-bold">{t('title')}</h1>
      <Input
        type="search"
        className="sm:max-w-sm"
        aria-label={t('search')}
        placeholder={t('search')}
        value={filters.q}
        onChange={(e) => setFilters({ q: e.target.value, page: 1 })}
      />
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <Loading />}
      {data && data.items.length === 0 && <Empty text={t('empty')} />}
      {data && data.items.length > 0 && (
        <>
          <UsersTable rows={data.items} />
          <Pager {...data} page={filters.page} onPage={(page) => setFilters({ page })} />
        </>
      )}
    </>
  );
}
