import { useTranslations } from 'next-intl';
import { Clock, MailCheck, ShieldCheck } from 'lucide-react';
import { AuthLayout, type AuthBenefit } from '../_components/auth-layout';
import { ForgotPasswordForm } from './_components/forgot-password-form';

const BENEFITS: AuthBenefit[] = [
  { icon: MailCheck, label: 'link' },
  { icon: Clock, label: 'hour' },
  { icon: ShieldCheck, label: 'safe' },
];

export default function ForgotPasswordPage() {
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
