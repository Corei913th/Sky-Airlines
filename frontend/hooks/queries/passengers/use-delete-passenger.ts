'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PASSENGERS } from '@/constants/queries';
import { passengerService } from '@/lib/passenger-service';

export function useDeletePassenger() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => passengerService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PASSENGERS.list }),
  });
}
