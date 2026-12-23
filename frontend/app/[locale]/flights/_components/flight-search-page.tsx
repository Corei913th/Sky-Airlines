'use client';

import { useTranslations } from 'next-intl';
import { MotionConfig } from 'framer-motion';
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryState,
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
import { SearchBand } from './search-band';
import { useResultView } from '../_lib/use-result-view';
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
  const t = useTranslations('search');
  const [criteria, setCriteria] = useQueryStates(searchParamParsers, { history: 'push' });

  const [editing, setEditing] = useQueryState(
    'edit',
    parseAsBoolean.withDefault(false).withOptions({ history: 'push' }),
  );
  const [, setView] = useResultView();

  const dto: Partial<SearchFlightsDto> = {
    ...criteria,
    returnDate: criteria.returnDate ?? undefined,
    maxConnections: (criteria.maxConnections ?? undefined) as 0 | 1 | 2 | undefined,
  };

  const { data: offers, isFetching, error, refetch } = useFlightSearch(dto);

  return (
    <MotionConfig reducedMotion="user">
      <>
        <h1 className="sr-only">{t('heading')}</h1>
        {searchSchema.safeParse(dto).success && !editing ? (
          <SearchBand className="py-3 md:sticky md:top-20 md:z-30">
            <SearchSummary
              criteria={dto}
              onEdit={() => void setEditing(true)}
              onDates={(dates) => {
                void setView({});
                void setCriteria(dates);
              }}
            />
          </SearchBand>
        ) : (
          <FlightSearchForm
            initial={dto}
            showIdeas={!searchSchema.safeParse(dto).success}
            onSubmit={(next) => {
              void setEditing(false);
              void setView({});
              void setCriteria(next);
            }}
          />
        )}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <FlightResults
            offers={offers}
            isLoading={isFetching && !offers}
            error={error}
            onRetry={() => void refetch()}
          />
        </div>
      </>
    </MotionConfig>
  );
}
