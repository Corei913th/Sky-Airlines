'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreatePassengerDto } from '@sky-airlines/contracts';
import { PASSENGERS } from '@/constants/queries';
import { passengerService } from '@/lib/passenger-service';

export function useCreatePassenger() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreatePassengerDto) => passengerService.create(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PASSENGERS.list }),
  });
}
