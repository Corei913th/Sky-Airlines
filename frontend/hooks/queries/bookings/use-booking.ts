'use client';

import { useQuery } from '@tanstack/react-query';
import { BOOKINGS } from '@/constants/queries';
import { bookingService } from '@/lib/booking-service';
import { BookingStatus } from '@sky-airlines/contracts';
import { VisibilityState } from '@/constants/visibility-state';

export function useBooking(id: string, options?: { poll?: boolean }) {
  const poll = options?.poll ?? false;

  return useQuery({
    queryKey: BOOKINGS.detail(id),
    queryFn: () => bookingService.get(id),
    enabled: Boolean(id),
    refetchIntervalInBackground: false,
    refetchInterval: (query) => {
      if (!poll) return false;
      if (typeof document !== 'undefined' && document.visibilityState === VisibilityState.HIDDEN)
        return false;
      const status = query.state.data?.status;
      return status === BookingStatus.PENDING || status === BookingStatus.CONFIRMING ? 4000 : false;
    },
  });
}
