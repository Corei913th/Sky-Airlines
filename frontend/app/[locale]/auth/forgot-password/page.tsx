import { useTranslations, type Locale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { Clock, MailCheck, ShieldCheck } from 'lucide-react';
import { AuthLayout, type AuthBenefit } from '../_components/auth-layout';
import { ForgotPasswordForm } from './_components/forgot-password-form';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('forgotPassword');

const BENEFITS: AuthBenefit[] = [
  { icon: MailCheck, label: 'link' },
  { icon: Clock, label: 'hour' },
  { icon: ShieldCheck, label: 'safe' },
];

export default function ForgotPasswordPage({
  params,
}: Readonly<{ params: Promise<{ locale: Locale }> }>) {
  // Lets the page be built ahead for each language.
  setRequestLocale(use(params).locale);
  const t = useTranslations('auth.forgot');
  return (
    <AuthLayout
      photo={{ src: '/photos/auth-sky.jpg', alt: t('photo') }}
      title={t('heading')}
      text={t('lead')}
      benefits={BENEFITS}
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
