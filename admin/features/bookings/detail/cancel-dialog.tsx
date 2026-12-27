'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LoadingButton } from '@/components/ui/loading-button';

type CancelDialogProps = Readonly<{
  refund: string;
  loading: boolean;
  onConfirm: (close: () => void) => void;
}>;

export function CancelDialog({ refund, loading, onConfirm }: CancelDialogProps) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        {t('cancellation.cancel')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('cancellation.cancel')}</DialogTitle>
            <DialogDescription>{t('cancellation.cancelText', { refund })}</DialogDescription>
          </DialogHeader>
          <LoadingButton
            variant="destructive"
            loading={loading}
            onClick={() => onConfirm(() => setOpen(false))}
          >
            {t('common.confirm')}
          </LoadingButton>
        </DialogContent>
      </Dialog>
    </>
  );
}
