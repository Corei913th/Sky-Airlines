'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { isAxiosError } from 'axios';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { NotFoundScreen } from '@/components/not-found-screen';
import { Failed, Loading } from '@/components/states';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/config/routes';
import { PaymentSheet } from '@/features/payments/detail/payment-sheet';
import { usePayment } from '@/hooks/queries/payments/use-payment';

export default function PaymentPage() {
  const { reference } = useParams<{ reference: string }>();
  const t = useTranslations();
  const { data, error, isError, refetch } = usePayment(decodeURIComponent(reference));
  const missing = isAxiosError(error) && error.response?.status === 404;

  return (
    <PageContainer>
      <div className="space-y-4">
        <Link href={ROUTES.payments} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
          <Icons.chevronLeft />
          {t('nav.payments')}
        </Link>
        {missing && <NotFoundScreen text={t('payments.missing')} />}
        {isError && !missing && <Failed onRetry={refetch} />}
        {!data && !isError && <Loading />}
        {data && <PaymentSheet payment={data} />}
      </div>
    </PageContainer>
  );
}
