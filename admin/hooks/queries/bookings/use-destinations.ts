'use client';

import { useQuery } from '@tanstack/react-query';
import { BOOKINGS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useDestinations() {
  return useQuery({ queryKey: BOOKINGS.destinations, queryFn: adminApi.destinations });
}
