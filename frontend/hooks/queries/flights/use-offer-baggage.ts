'use client';

import { useQuery } from '@tanstack/react-query';
import { flightService } from '@/lib/flight-service';
import { OFFERS } from '@/constants/queries';

export function useOfferBaggage(offerId: string) {
  return useQuery({
    queryKey: OFFERS.baggage(offerId),
    queryFn: () => flightService.getBaggage(offerId),
    retry: false,
  });
}
