import { useTranslations, type Locale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { ACCOUNT_BENEFITS } from '../_components/account-benefits';
import { AuthLayout } from '../_components/auth-layout';
import { LoginForm } from './_components/login-form';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('login');

export default function LoginPage({ params }: Readonly<{ params: Promise<{ locale: Locale }> }>) {
  // Lets the page be built ahead for each language.
  setRequestLocale(use(params).locale);
  const t = useTranslations('auth.login');
  return (
    <AuthLayout
      photo={{
        src: '/photos/auth-login.jpg',
        alt: t('photo'),
        position: 'object-[center_30%]',
      }}
      title={t('heading')}
      text={t('lead')}
      benefits={ACCOUNT_BENEFITS}
    >
      <LoginForm />
    </AuthLayout>
  );
}
