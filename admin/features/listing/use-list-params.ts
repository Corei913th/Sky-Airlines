import { parseAsInteger, useQueryStates } from 'nuqs';
import { getColumnFilterParser, getSortingStateParser } from '@/lib/data-table-parsers';
import type { ColumnFilterItem } from '@/lib/data-table-types';

export const DEFAULT_PER_PAGE = 10;
// The API refuses a longer search.
const SEARCH_MAX_LENGTH = 100;

const first = (filters: ColumnFilterItem[] | null) => [filters?.[0]?.value ?? []].flat()[0];

/** What a data table wrote in the URL, as the admin API's list query. */
export function useListParams() {
  const [url] = useQueryStates({
    page: parseAsInteger.withDefault(1),
    perPage: parseAsInteger.withDefault(DEFAULT_PER_PAGE),
    sort: getSortingStateParser().withDefault([]),
    q: getColumnFilterParser('q', 'text'),
    status: getColumnFilterParser('status', 'select'),
  });
  const [sort] = url.sort;

  return {
    page: url.page,
    perPage: url.perPage,
    sort: sort && `${sort.id}.${sort.desc ? 'desc' : 'asc'}`,
    q: first(url.q)?.slice(0, SEARCH_MAX_LENGTH),
    status: first(url.status),
  };
}
