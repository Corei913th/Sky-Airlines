'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useRouter } from '@/i18n/navigation';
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
  label,
}: Readonly<{ bookingId: string; label?: string }>) {
  const router = useRouter();
  const toast = useToast();
  const t = useTranslations('booking');
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useCancelBooking();

  const cancel = () =>
    mutate(bookingId, {
      onSuccess: () => {
        toast.success(t('cancelled'));
        router.push(ROUTES.bookings);
      },
      onError: (error) => {
        setOpen(false);
        toast.error(getFriendlyErrorMessage(error, 'failed.cancelBooking'));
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
        {label ?? t('cancelThis')}
      </DialogTrigger>
      <DialogContent showCloseButton={false} className={SHEET_CONTENT}>
        <DialogHeader>
          <DialogTitle>{t('cancelTitle')}</DialogTitle>
          <DialogDescription>{t('cancelText')}</DialogDescription>
        </DialogHeader>
        <DialogFooter className={SHEET_FOOTER}>
          <Button
            type="button"
            variant="outline"
            className="h-12 text-base"
            onClick={() => setOpen(false)}
          >
            {t('keep')}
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
            {t('cancel')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
