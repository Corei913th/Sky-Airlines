'use client';

import { useParams } from 'next/navigation';
import { isAxiosError } from 'axios';
import { useTranslations } from 'next-intl';
import { BackButton } from '@/components/back-button';
import PageContainer from '@/components/layout/page-container';
import { NotFoundScreen } from '@/components/not-found-screen';
import { Failed, Loading } from '@/components/states';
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
        <BackButton fallback={ROUTES.payments} label={t('nav.payments')} />
        {missing && <NotFoundScreen text={t('payments.missing')} />}
        {isError && !missing && <Failed onRetry={refetch} />}
        {!data && !isError && <Loading />}
        {data && <PaymentSheet payment={data} />}
      </div>
    </PageContainer>
  );
}
