import { useTranslations, type Locale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { ACCOUNT_BENEFITS } from '../_components/account-benefits';
import { AuthLayout } from '../_components/auth-layout';
import { RegisterForm } from './_components/register-form';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('signup');

export default function SignupPage({ params }: Readonly<{ params: Promise<{ locale: Locale }> }>) {
  // Lets the page be built ahead for each language.
  setRequestLocale(use(params).locale);
  const t = useTranslations('auth.signup');
  return (
    <AuthLayout
      photo={{
        src: '/photos/auth-signup.jpg',
        alt: t('photo'),
        position: 'object-[center_20%]',
      }}
      title={t('heading')}
      text={t('lead')}
      benefits={ACCOUNT_BENEFITS}
    >
      <RegisterForm />
    </AuthLayout>
  );
}
