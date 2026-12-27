'use client';

import { useTranslations } from 'next-intl';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAbandonPayment } from '@/hooks/queries/payments/use-abandon-payment';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';

type ChangeMethodButtonProps = { bookingId: string; onLeft: () => void };

export function ChangeMethodButton({ bookingId, onLeft }: Readonly<ChangeMethodButtonProps>) {
  const t = useTranslations('pay');
  const toast = useToast();
  const { mutate, isPending } = useAbandonPayment();

  const leave = () =>
    mutate(bookingId, {
      onSuccess: onLeft,
      onError: (error) => toast.error(getFriendlyErrorMessage(error, 'failed.changeMethod')),
    });

  return (
    <Button variant="ghost" className="h-12 w-full text-base" onClick={leave} disabled={isPending}>
      <ArrowLeft aria-hidden className="size-5" />
      {t('changeMethod')}
    </Button>
  );
}
