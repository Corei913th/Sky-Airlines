'use client';

import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryStates,
} from 'nuqs';
import { PERIODS, SORTS, type Period, type Sort } from './sort-and-filter';

// Sort and filters live in the URL, like the search itself: reload and share keep them.
export function useResultView() {
  return useQueryStates({
    sort: parseAsStringEnum<Sort>([...SORTS]).withDefault('best'),
    maxStops: parseAsInteger,
    airlines: parseAsArrayOf(parseAsString).withDefault([]),
    periods: parseAsArrayOf(
      parseAsStringEnum<Period>(Object.keys(PERIODS) as Period[]),
    ).withDefault([]),
  });
}
