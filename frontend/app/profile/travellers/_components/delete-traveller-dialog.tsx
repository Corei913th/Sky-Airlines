'use client';

import { Loader2 } from 'lucide-react';
import type { PassengerProfile } from '@sky-airlines/contracts';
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
} from '@/components/ui/dialog';
import { useDeletePassenger } from '@/hooks/queries/passengers/use-delete-passenger';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';

type DeleteTravellerDialogProps = Readonly<{
  passenger: PassengerProfile;
  onClose: () => void;
  onDeleted: () => void;
}>;

export function DeleteTravellerDialog({
  passenger,
  onClose,
  onDeleted,
}: DeleteTravellerDialogProps) {
  const toast = useToast();
  const { mutateAsync, isPending } = useDeletePassenger();

  const confirm = async () => {
    try {
      await mutateAsync(passenger.id);
      toast.success('Voyageur supprimé');
      onDeleted();
    } catch (error) {
      toast.error(
        getFriendlyErrorMessage(error, 'Le voyageur n’a pas pu être supprimé. Réessayez.'),
      );
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className={SHEET_CONTENT}>
        <DialogHeader>
          <DialogTitle>
            Supprimer {passenger.firstName} {passenger.lastName} ?
          </DialogTitle>
          <DialogDescription>
            Cette personne ne sera plus proposée à la réservation. Vos réservations existantes ne
            changent pas.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className={SHEET_FOOTER}>
          <DialogClose render={<Button variant="outline" className="h-12 text-base" />}>
            Annuler
          </DialogClose>
          <Button
            variant="destructive"
            className="h-12 text-base font-semibold"
            disabled={isPending}
            onClick={confirm}
          >
            {isPending && <Loader2 aria-hidden="true" className="animate-spin" />}
            {isPending ? 'Suppression…' : 'Supprimer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
