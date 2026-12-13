'use client';

import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryStates,
} from 'nuqs';
import {
  CABIN_CLASSES,
  searchSchema,
  type CabinClass,
  type SearchFlightsDto,
} from '@sky-airlines/contracts';
import { FlightSearchForm } from './flight-search-form';
import { FlightResults } from './flight-results';
import { SearchSummary } from './search-summary';
import { useFlightSearch } from '@/hooks/queries/flights/use-flight-search';

// Search criteria live in the URL (not a component/context state) — shareable, bookmarkable, and
// restored as-is on reload, unlike the old app's hand-rolled querystring (de)serialization.
const searchParamParsers = {
  origin: parseAsString.withDefault(''),
  destination: parseAsString.withDefault(''),
  departureDate: parseAsString.withDefault(''),
  returnDate: parseAsString,
  adults: parseAsInteger.withDefault(1),
  childAges: parseAsArrayOf(parseAsInteger).withDefault([]),
  cabinClass: parseAsStringEnum<CabinClass>([...CABIN_CLASSES]).withDefault('economy'),
  maxConnections: parseAsInteger,
};

export function FlightSearchPage() {
  const [criteria, setCriteria] = useQueryStates(searchParamParsers);

  const [editing, setEditing] = useState(false);

  const dto: Partial<SearchFlightsDto> = {
    ...criteria,
    returnDate: criteria.returnDate ?? undefined,
    maxConnections: (criteria.maxConnections ?? undefined) as 0 | 1 | 2 | undefined,
  };

  const { data: offers, isFetching, error, refetch } = useFlightSearch(dto);

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {searchSchema.safeParse(dto).success && !editing ? (
          <SearchSummary
            criteria={dto}
            onEdit={() => setEditing(true)}
            onDates={(dates) => void setCriteria(dates)}
          />
        ) : (
          <FlightSearchForm
            initial={dto}
            onSubmit={(next) => {
              setEditing(false);
              void setCriteria(next);
            }}
          />
        )}
        <FlightResults
          offers={offers}
          isLoading={isFetching && !offers}
          error={error}
          onRetry={() => void refetch()}
        />
      </div>
    </MotionConfig>
  );
}
