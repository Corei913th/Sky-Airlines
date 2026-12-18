'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdatePassengerDto } from '@sky-airlines/contracts';
import { PASSENGERS } from '@/constants/queries';
import { passengerService } from '@/lib/passenger-service';

export function useUpdatePassenger() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdatePassengerDto }) =>
      passengerService.update(id, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PASSENGERS.list }),
  });
}
