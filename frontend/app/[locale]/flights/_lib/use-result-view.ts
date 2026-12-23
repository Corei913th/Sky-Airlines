'use client';

import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryStates,
} from 'nuqs';
import { PERIODS, SORTS, type Period, type Sort } from './sort-and-filter';

// Sort and filters live in the URL, like the search itself: reload and share keep them.
export function useResultView() {
  const [view, setState] = useQueryStates({
    page: parseAsInteger.withDefault(1),
    sort: parseAsStringEnum<Sort>([...SORTS]).withDefault('best'),
    maxStops: parseAsInteger,
    mobileMoney: parseAsBoolean.withDefault(false),
    airlines: parseAsArrayOf(parseAsString).withDefault([]),
    periods: parseAsArrayOf(
      parseAsStringEnum<Period>(Object.keys(PERIODS) as Period[]),
    ).withDefault([]),
  });

  // Any change of sort or filters goes back to the first page.
  const setView = (...[values, options]: Parameters<typeof setState>) =>
    setState({ page: null, ...values }, options);

  return [view, setView] as const;
}
