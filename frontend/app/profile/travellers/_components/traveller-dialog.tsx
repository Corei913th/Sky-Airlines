'use client';

import { useForm } from 'react-hook-form';
import type { CreatePassengerDto, PassengerProfile } from '@sky-airlines/contracts';
import { TravellerFields } from '@/components/traveller/traveller-fields';
import { PendingButton } from '@/components/pending-button';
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
import { useCreatePassenger } from '@/hooks/queries/passengers/use-create-passenger';
import { useUpdatePassenger } from '@/hooks/queries/passengers/use-update-passenger';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { cn } from '@/lib/utils';
import { MISSING } from '@/components/traveller/traveller-messages';

// A value the profile already holds cannot be cleared by an edit: the API has no way to unset it.
const KEPT_FIELDS = ['title', 'dateOfBirth', 'gender'] as const;

type TravellerDialogProps = Readonly<{ passenger: PassengerProfile | null; onClose: () => void }>;

export function TravellerDialog({ passenger, onClose }: TravellerDialogProps) {
  const toast = useToast();
  const create = useCreatePassenger();
  const update = useUpdatePassenger();
  const isPending = create.isPending || update.isPending;
  const form = useForm<CreatePassengerDto>({
    defaultValues: {
      firstName: passenger?.firstName ?? '',
      lastName: passenger?.lastName ?? '',
      title: passenger?.title ?? undefined,
      dateOfBirth: passenger?.dateOfBirth ?? undefined,
      gender: passenger?.gender ?? undefined,
    },
  });

  const onSubmit = async (dto: CreatePassengerDto) => {
    const cleared = KEPT_FIELDS.filter((key) => passenger?.[key] && !dto[key]);
    cleared.forEach((key) => form.setError(key, { message: MISSING[key] }));
    if (cleared.length > 0) return;
    try {
      if (passenger) await update.mutateAsync({ id: passenger.id, dto });
      else await create.mutateAsync(dto);
      toast.success(passenger ? 'Voyageur modifié' : 'Voyageur ajouté');
      onClose();
    } catch (error) {
      toast.error(
        getFriendlyErrorMessage(error, 'Le voyageur n’a pas pu être enregistré. Réessayez.', {
          409: 'Vous avez atteint la limite de 20 voyageurs.',
        }),
      );
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className={cn(SHEET_CONTENT, 'max-h-[90dvh] overflow-y-auto sm:max-w-md')}
      >
        <DialogHeader>
          <DialogTitle>{passenger ? 'Modifier le voyageur' : 'Ajouter un voyageur'}</DialogTitle>
          <DialogDescription>Seuls le prénom et le nom sont obligatoires.</DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
          <TravellerFields control={form.control} requireAll={false} />
          <DialogFooter className={SHEET_FOOTER}>
            <DialogClose render={<Button variant="outline" className="h-12 text-base" />}>
              Annuler
            </DialogClose>
            <PendingButton
              pending={isPending}
              pendingLabel="Enregistrement…"
              className="h-12 text-base font-bold sm:h-11 sm:w-auto"
            >
              Enregistrer
            </PendingButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
