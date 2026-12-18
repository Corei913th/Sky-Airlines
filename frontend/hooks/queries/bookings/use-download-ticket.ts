'use client';

import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { bookingService } from '@/lib/booking-service';

export function useDownloadTicket() {
  const toast = useToast();

  return useMutation({
    mutationFn: (id: string) => bookingService.downloadTicket(id),
    onError: (error) => {
      toast.error(
        getFriendlyErrorMessage(
          error,
          'Le téléchargement du billet a échoué. Réessayez dans un instant.',
          {
            409: 'Le billet est disponible uniquement une fois la réservation confirmée.',
          },
        ),
      );
    },
  });
}
