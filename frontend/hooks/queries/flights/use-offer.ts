'use client';

import { useQuery } from '@tanstack/react-query';
import { flightService } from '@/lib/flight-service';
import { OFFERS } from '@/constants/queries';

export function useOffer(id: string) {
  return useQuery({
    queryKey: OFFERS.detail(id),
    queryFn: () => flightService.getOffer(id),
    retry: false,
    // The price may move: read it again each time the traveller comes back.
    staleTime: 0,
  });
}
