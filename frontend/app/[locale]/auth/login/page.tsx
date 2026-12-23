import { useTranslations } from 'next-intl';
import { ACCOUNT_BENEFITS } from '../_components/account-benefits';
import { AuthLayout } from '../_components/auth-layout';
import { LoginForm } from './_components/login-form';

export default function LoginPage() {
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
