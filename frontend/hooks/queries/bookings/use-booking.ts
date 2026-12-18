'use client';

import { useQuery } from '@tanstack/react-query';
import { BOOKINGS } from '@/constants/queries';
import { bookingService } from '@/lib/booking-service';

export function useBooking(id: string, options?: { poll?: boolean }) {
  const poll = options?.poll ?? false;

  return useQuery({
    queryKey: BOOKINGS.detail(id),
    queryFn: () => bookingService.get(id),
    enabled: Boolean(id),
    refetchIntervalInBackground: false,
    refetchInterval: (query) => {
      if (!poll) return false;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return false;
      const status = query.state.data?.status;
      return status === 'PENDING' || status === 'CONFIRMING' ? 4000 : false;
    },
  });
}
