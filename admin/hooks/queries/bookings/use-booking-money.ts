'use client';

import { useQuery } from '@tanstack/react-query';
import { BOOKINGS } from '@/constants/queries';
import { adminApi } from '@/lib/admin-api';

export function useBookingMoney(id: string) {
  return useQuery({ queryKey: BOOKINGS.money(id), queryFn: () => adminApi.bookingMoney(id) });
}
