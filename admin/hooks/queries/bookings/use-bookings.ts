'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { BOOKINGS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useBookings(params: Parameters<typeof adminApi.bookings>[0]) {
  return useQuery({
    queryKey: BOOKINGS.list(params),
    queryFn: () => adminApi.bookings(params),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
}
