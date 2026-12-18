'use client';

import { useQuery } from '@tanstack/react-query';
import { BOOKINGS } from '@/constants/queries';
import { bookingService } from '@/lib/booking-service';

export function useBookings() {
  return useQuery({
    queryKey: BOOKINGS.list,
    queryFn: () => bookingService.list(),
  });
}
