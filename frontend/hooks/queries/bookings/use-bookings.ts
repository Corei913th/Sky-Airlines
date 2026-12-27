'use client';

import { useQuery } from '@tanstack/react-query';
import { BOOKINGS } from '@/constants/queries';
import { bookingService } from '@/lib/booking-service';
import { useAuthContext } from '@/providers/auth-provider';

export function useBookings() {
  const { isConnected } = useAuthContext();

  return useQuery({
    // A visitor has no bookings: asking would only be refused.
    enabled: isConnected,
    queryKey: BOOKINGS.list,
    queryFn: () => bookingService.list(),
  });
}
