'use client';

import { useQuery } from '@tanstack/react-query';
import { BOOKINGS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useBooking(id: string) {
  return useQuery({
    queryKey: BOOKINGS.detail(id),
    queryFn: () => adminApi.booking(id),
    enabled: id !== '',
  });
}
