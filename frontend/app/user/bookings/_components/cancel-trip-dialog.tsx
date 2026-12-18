'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { SHEET_CONTENT, SHEET_FOOTER } from '@/components/bottom-sheet';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useCancelBooking } from '@/hooks/queries/bookings/use-cancel-booking';
import { useToast } from '@/hooks/use-toast';
import type { ApiError } from '@/lib/api-error';
import { getFriendlyErrorMessage } from '@/lib/api-error';

const CONFLICT = 409;

export function CancelTripDialog({ bookingId }: Readonly<{ bookingId: string }>) {
  const [open, setOpen] = useState(false);
  const cancel = useCancelBooking();
  const toast = useToast();

  const confirm = () =>
    cancel.mutate(bookingId, {
      onSuccess: () => {
        toast.success('Réservation annulée');
        setOpen(false);
      },
      onError: (error) => {
        toast.error(
          getFriendlyErrorMessage(error, 'L’annulation a échoué. Réessayez dans un instant.', {
            [CONFLICT]: 'Cette réservation ne peut plus être annulée.',
          }),
        );
        // The list is refreshing: the card will show the real state.
        if ((error as ApiError).status === CONFLICT) setOpen(false);
      },
    });

  return (
    <Dialog open={open} onOpenChange={(next) => !cancel.isPending && setOpen(next)}>
      <DialogTrigger render={<Button variant="ghost" className="h-12 w-full px-4 text-base" />}>
        Annuler
      </DialogTrigger>
      <DialogContent showCloseButton={false} className={SHEET_CONTENT}>
        <DialogHeader>
          <DialogTitle>Annuler cette réservation ?</DialogTitle>
          <DialogDescription>Cette action est définitive.</DialogDescription>
        </DialogHeader>
        <DialogFooter className={SHEET_FOOTER}>
          <DialogClose
            render={
              <Button variant="outline" className="h-12 text-base" disabled={cancel.isPending} />
            }
          >
            Garder la réservation
          </DialogClose>
          <Button
            variant="destructive"
            className="h-12 text-base font-semibold"
            disabled={cancel.isPending}
            onClick={confirm}
          >
            {cancel.isPending && <Loader2 aria-hidden className="animate-spin" />}
            {cancel.isPending ? 'Annulation…' : 'Annuler la réservation'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
