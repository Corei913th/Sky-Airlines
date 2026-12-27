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
import { CustomerSheet } from '@/features/users/detail/customer-sheet';
import { useUser } from '@/hooks/queries/users/use-user';

export default function CustomerPage() {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations();
  const { data, error, isError, refetch } = useUser(id);
  const missing = isAxiosError(error) && error.response?.status === 404;

  return (
    <PageContainer>
      <div className="space-y-4">
        <Link href={ROUTES.customers} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
          <Icons.chevronLeft />
          {t('nav.customers')}
        </Link>
        {missing && <NotFoundScreen text={t('customer.missing')} />}
        {isError && !missing && <Failed onRetry={refetch} />}
        {!data && !isError && <Loading />}
        {data && <CustomerSheet user={data} />}
      </div>
    </PageContainer>
  );
}
