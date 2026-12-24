import { getTranslations } from 'next-intl/server';
import { ACCOUNT_BENEFITS } from '../auth/_components/account-benefits';
import { AuthLayout } from '../auth/_components/auth-layout';
import { SetPasswordForm } from './_components/set-password-form';
import type { PageProps } from '@/types/common';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('setPassword', { hidden: true });

export default async function SetPasswordPage({ searchParams }: Readonly<PageProps<unknown>>) {
  const { token } = await searchParams;
  const tokenValue = Array.isArray(token) ? token[0] : token;
  const t = await getTranslations('auth.setPassword');

  return (
    <AuthLayout
      photo={{ src: '/photos/auth-sky.jpg', alt: t('photo') }}
      title={t('heading')}
      text={t('lead')}
      benefits={ACCOUNT_BENEFITS}
    >
      <SetPasswordForm token={tokenValue ?? ''} />
    </AuthLayout>
  );
}
