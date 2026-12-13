import { ACCOUNT_BENEFITS } from '../_components/account-benefits';
import { AuthLayout } from '../_components/auth-layout';
import { RegisterForm } from './_components/register-form';

export default function SignupPage() {
  return (
    <AuthLayout
      photo={{
        src: '/photos/auth-signup.webp',
        alt: 'Un couple et leur bébé, prêts à partir, devant un aéroport',
        position: 'object-[center_20%]',
      }}
      title="Votre prochaine belle histoire commence ici."
      text="Des retrouvailles, des vacances, un nouveau départ : créez votre compte, il ne vous faut qu’un e-mail."
      benefits={ACCOUNT_BENEFITS}
    >
      <RegisterForm />
    </AuthLayout>
  );
}
