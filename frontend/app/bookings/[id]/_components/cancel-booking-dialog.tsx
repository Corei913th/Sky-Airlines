'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { SHEET_CONTENT, SHEET_FOOTER } from '@/components/bottom-sheet';
import { ROUTES } from '@/constants/routes';
import { useCancelBooking } from '@/hooks/queries/bookings/use-cancel-booking';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';

export function CancelBookingDialog({
  bookingId,
  label = 'Annuler cette réservation',
}: Readonly<{ bookingId: string; label?: string }>) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useCancelBooking();

  const cancel = () =>
    mutate(bookingId, {
      onSuccess: () => {
        toast.success('Réservation annulée');
        router.push(ROUTES.bookings);
      },
      onError: (error) => {
        setOpen(false);
        toast.error(
          getFriendlyErrorMessage(error, 'La réservation n’a pas pu être annulée. Réessayez.'),
        );
      },
    });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            className="min-h-11 w-full text-foreground underline underline-offset-4"
          />
        }
      >
        {label}
      </DialogTrigger>
      <DialogContent showCloseButton={false} className={SHEET_CONTENT}>
        <DialogHeader>
          <DialogTitle>Annuler cette réservation ?</DialogTitle>
          <DialogDescription>Cette action est définitive.</DialogDescription>
        </DialogHeader>
        <DialogFooter className={SHEET_FOOTER}>
          <Button
            type="button"
            variant="outline"
            className="h-12 text-base"
            onClick={() => setOpen(false)}
          >
            Garder la réservation
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="h-12 text-base font-semibold"
            onClick={cancel}
            disabled={isPending}
          >
            {isPending && (
              <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
            )}
            Annuler la réservation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
