'use client';

import { useQuery } from '@tanstack/react-query';
import { flightService } from '@/lib/flight-service';
import { OFFERS } from '@/constants/queries';

export function useSeatMaps(offerId: string, staleTime?: number) {
  return useQuery({
    queryKey: OFFERS.seatMaps(offerId),
    queryFn: () => flightService.getSeatMaps(offerId),
    retry: false,
    staleTime,
  });
}
