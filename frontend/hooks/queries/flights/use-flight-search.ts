'use client';

import { useQuery } from '@tanstack/react-query';
import type { SearchFlightsDto } from '@sky-airlines/contracts';
import { searchSchema } from '@sky-airlines/contracts';
import { flightService } from '@/lib/flight-service';
import { FLIGHTS } from '@/constants/queries';

const INVALID_KEY = ['FLIGHTS', 'SEARCH', 'invalid'];

// Validates before ever reaching the network — the search button is never the first place a
// bad combination of criteria gets caught.
export function useFlightSearch(criteria: Partial<SearchFlightsDto>) {
  const parsed = searchSchema.safeParse(criteria);

  return useQuery({
    queryKey: parsed.success ? FLIGHTS.search(parsed.data) : INVALID_KEY,
    queryFn: () => flightService.search(parsed.data as SearchFlightsDto),
    enabled: parsed.success,
    staleTime: 5 * 60 * 1000,
    retry: false,
    // Offline, say so instead of waiting in silence.
    networkMode: 'always',
  });
}
