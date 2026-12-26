'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { AdminUserDetail } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LoadingButton } from '@/components/ui/loading-button';
import { useSetActive } from '@/hooks/queries/users/use-set-active';

/** Closes a customer's account, or reopens it, after a confirmation. */
export function ActiveButton({ user }: Readonly<{ user: AdminUserDetail }>) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const change = useSetActive(user.id);
  const closed = user.deactivatedAt !== null;
  const action = closed ? 'reopen' : 'close';

  return (
    <>
      <Button variant={closed ? 'default' : 'destructive'} onClick={() => setOpen(true)}>
        {t(`customer.${action}`)}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t(`customer.${action}`)}</DialogTitle>
            <DialogDescription>
              {t(`customer.${action}Text`, { email: user.email })}
            </DialogDescription>
          </DialogHeader>
          <LoadingButton
            loading={change.isPending}
            onClick={() => change.mutate(closed, { onSettled: () => setOpen(false) })}
          >
            {t('common.confirm')}
          </LoadingButton>
        </DialogContent>
      </Dialog>
    </>
  );
}
