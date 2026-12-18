'use client';

import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { bookingService } from '@/lib/booking-service';

const NOT_READY = 'Le billet n’est pas encore prêt. Réessayez dans un instant.';

export function useDownloadTicket() {
  const toast = useToast();

  return useMutation({
    mutationFn: (id: string) => bookingService.downloadTicket(id),
    onError: (error) => {
      toast.error(getFriendlyErrorMessage(error, NOT_READY, { 409: NOT_READY }));
    },
  });
}
