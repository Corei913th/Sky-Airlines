'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateBookingDto } from '@sky-airlines/contracts';
import { BOOKINGS } from '@/constants/queries';
import { bookingService } from '@/lib/booking-service';

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateBookingDto) => bookingService.create(dto),
    onSuccess: (booking) => {
      queryClient.setQueryData(BOOKINGS.detail(booking.id), booking);
      void queryClient.invalidateQueries({ queryKey: BOOKINGS.list });
    },
  });
}
