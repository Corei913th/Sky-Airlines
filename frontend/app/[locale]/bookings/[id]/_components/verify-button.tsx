'use client';

import { useTranslations } from 'next-intl';
import { RefreshCw } from 'lucide-react';
import type { Booking } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { useVerifyPayment } from '@/hooks/queries/payments/use-verify-payment';
import { useToast } from '@/hooks/use-toast';

/** Asks the server where the booking stands. It never starts a payment. */
export function VerifyButton({ booking }: Readonly<{ booking: Booking }>) {
  const t = useTranslations('booking');
  const toast = useToast();
  const { mutate, isPending } = useVerifyPayment();

  const verify = () =>
    mutate(booking.id, {
      onSuccess: ({ status, payment }) => {
        if (status === booking.status && payment === booking.payment) toast.info(t('nothingNew'));
      },
      onError: () => toast.error(t('cannotVerify')),
    });

  return (
    <Button className="h-12 w-full text-base font-bold" onClick={verify} disabled={isPending}>
      {t('verify')}
      <RefreshCw
        aria-hidden
        className={isPending ? 'size-5 animate-spin motion-reduce:animate-none' : 'size-5'}
      />
    </Button>
  );
}
