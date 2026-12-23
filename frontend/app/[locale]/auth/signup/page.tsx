import { useTranslations } from 'next-intl';
import { ACCOUNT_BENEFITS } from '../_components/account-benefits';
import { AuthLayout } from '../_components/auth-layout';
import { RegisterForm } from './_components/register-form';

export default function SignupPage() {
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
