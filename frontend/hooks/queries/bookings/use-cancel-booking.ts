'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BOOKINGS } from '@/constants/queries';
import { bookingService } from '@/lib/booking-service';

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => bookingService.cancel(id),
    onSuccess: (_booking, id) => {
      void queryClient.invalidateQueries({ queryKey: BOOKINGS.list });
      void queryClient.invalidateQueries({ queryKey: BOOKINGS.detail(id) });
    },
  });
}
