'use client';

import { useQuery } from '@tanstack/react-query';
import { flightService } from '@/lib/flight-service';
import { PLACES } from '@/constants/queries';

export function useSearchPlaces(query: string) {
  return useQuery({
    queryKey: PLACES.search(query),
    queryFn: () => flightService.searchPlaces(query),
    enabled: query.trim().length >= 2,
    staleTime: Infinity,
    retry: false,
  });
}
