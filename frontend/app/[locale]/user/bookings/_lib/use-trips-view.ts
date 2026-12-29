'use client';

import { parseAsInteger, parseAsString, parseAsStringEnum, useQueryStates } from 'nuqs';
import { TABS, TripTab } from './bucket';

export const tabParser = parseAsStringEnum<TripTab>([...TABS]);

const PARSERS = {
  tab: tabParser.withDefault(TripTab.UPCOMING),
  airline: parseAsString,
  page: parseAsInteger.withDefault(1),
};

/** Tab, airline and page, kept in the address: the back button returns to the same list. */
export function useTripsView() {
  const [view, setView] = useQueryStates(PARSERS, { history: 'push' });
  return {
    ...view,
    // Another tab or airline is another list: it starts at its first page.
    setTab: (tab: TripTab | null) => void setView({ tab, page: null }),
    setAirline: (airline: string | null) => void setView({ airline, page: null }),
    setPage: (page: number) => void setView({ page }),
  };
}
