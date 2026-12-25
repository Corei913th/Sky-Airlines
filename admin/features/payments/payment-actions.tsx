import Link from 'next/link';
import type { AdminPaymentRow } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Button, buttonVariants } from '@/components/ui/button';
import { useCopy } from '@/hooks/use-copy';

export function PaymentActions({ payment }: Readonly<{ payment: AdminPaymentRow }>) {
  const t = useTranslations('payments');
  const copy = useCopy();

  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => copy(payment.providerReference ?? payment.reference)}
      >
        <Icons.page />
        {t('copy')}
      </Button>
      <Link
        href={`/bookings/${payment.bookingId}?tab=payments`}
        className={buttonVariants({ variant: 'outline', size: 'sm' })}
      >
        {t('open')}
        <Icons.arrowRight />
      </Link>
    </div>
  );
}
