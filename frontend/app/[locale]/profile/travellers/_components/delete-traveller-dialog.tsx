'use client';

import { useTranslations } from 'next-intl';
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
  const t = useTranslations('profile');
  const common = useTranslations('common');
  const { mutateAsync, isPending } = useDeletePassenger();

  const confirm = async () => {
    try {
      await mutateAsync(passenger.id);
      toast.success(t('deleted'));
      onDeleted();
    } catch (error) {
      toast.error(getFriendlyErrorMessage(error, 'failed.deleteTraveller'));
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className={SHEET_CONTENT}>
        <DialogHeader>
          <DialogTitle>
            {t('deleteTitle', { name: `${passenger.firstName} ${passenger.lastName}` })}
          </DialogTitle>
          <DialogDescription>{t('deleteText')}</DialogDescription>
        </DialogHeader>
        <DialogFooter className={SHEET_FOOTER}>
          <DialogClose render={<Button variant="outline" className="h-12 text-base" />}>
            {common('cancel')}
          </DialogClose>
          <Button
            variant="destructive"
            className="h-12 text-base font-semibold"
            disabled={isPending}
            onClick={confirm}
          >
            {isPending && <Loader2 aria-hidden="true" className="animate-spin" />}
            {common(isPending ? 'deleting' : 'delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
