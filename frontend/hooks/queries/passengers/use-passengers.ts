'use client';

import { useQuery } from '@tanstack/react-query';
import { PASSENGERS } from '@/constants/queries';
import { passengerService } from '@/lib/passenger-service';

export function usePassengers() {
  return useQuery({
    queryKey: PASSENGERS.list,
    queryFn: () => passengerService.list(),
  });
}
