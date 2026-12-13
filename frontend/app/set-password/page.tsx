import { ACCOUNT_BENEFITS } from '../auth/_components/account-benefits';
import { AuthLayout } from '../auth/_components/auth-layout';
import { SetPasswordForm } from './_components/set-password-form';
import type { PageProps } from '@/types/common';

export default async function SetPasswordPage({ searchParams }: Readonly<PageProps<unknown>>) {
  const { token } = await searchParams;
  const tokenValue = Array.isArray(token) ? token[0] : token;

  return (
    <AuthLayout
      photo={{ src: '/photos/auth-sky.jpg', alt: 'Un avion en approche dans un ciel bleu' }}
      title="Plus qu’un pas avant le décollage."
      text="Choisissez votre mot de passe : votre compte vous attend."
      benefits={ACCOUNT_BENEFITS}
    >
      <SetPasswordForm token={tokenValue ?? ''} />
    </AuthLayout>
  );
}
