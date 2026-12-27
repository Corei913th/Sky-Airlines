'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BOOKINGS } from '@/constants/queries';
import { paymentService } from '@/lib/payment-service';

export function useAbandonPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => paymentService.abandon(bookingId),
    onSuccess: (booking, bookingId) => {
      queryClient.setQueryData(BOOKINGS.detail(bookingId), booking);
      void queryClient.invalidateQueries({ queryKey: BOOKINGS.list });
    },
  });
}
