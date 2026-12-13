import { ACCOUNT_BENEFITS } from '../_components/account-benefits';
import { AuthLayout } from '../_components/auth-layout';
import { LoginForm } from './_components/login-form';

export default function LoginPage() {
  return (
    <AuthLayout
      photo={{
        src: '/photos/auth-login.webp',
        alt: 'Une famille souriante, valises et passeport en main, devant un aéroport',
        position: 'object-[center_30%]',
      }}
      title="Heureux de vous revoir."
      text="Ceux que vous aimez ne sont peut-être qu’à un vol d’ici. Reprenons votre voyage."
      benefits={ACCOUNT_BENEFITS}
    >
      <LoginForm />
    </AuthLayout>
  );
}
