'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { useVerifyPayment } from '@/hooks/queries/payments/use-verify-payment';
import { useToast } from '@/hooks/use-toast';
import { BookingPayment, BookingStatus, type PaymentMethod } from '@sky-airlines/contracts';

type OtherMethodNoticeProps = { bookingId: string; underWay: PaymentMethod };

export function OtherMethodNotice({ bookingId, underWay }: Readonly<OtherMethodNoticeProps>) {
  const router = useRouter();
  const toast = useToast();
  const t = useTranslations('pay');
  const { mutate, isPending } = useVerifyPayment();

  const verify = () =>
    mutate(bookingId, {
      onSuccess: ({ status, payment }) => {
        if (status === BookingStatus.PENDING && payment !== BookingPayment.FAILED)
          toast.info(t('stillPending'));
        else router.replace(ROUTES.booking(bookingId));
      },
      onError: () => toast.error(t('verifyFailed')),
    });

  return (
    <div
      role="status"
      className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm shadow-sm"
    >
      <p className="flex items-center gap-2 font-medium">
        <Info aria-hidden className="size-5 shrink-0 text-primary" />
        {t('underWay', { method: underWay })}
      </p>
      <Button className="h-12 w-full text-base font-semibold" onClick={verify} disabled={isPending}>
        {t('verify')}
      </Button>
    </div>
  );
}
