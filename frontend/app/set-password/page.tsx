import { SetPasswordForm } from './_components/set-password-form';
import type { PageProps } from '@/types/common';

export default async function SetPasswordPage({ searchParams }: Readonly<PageProps<unknown>>) {
  const { token } = await searchParams;
  const tokenValue = Array.isArray(token) ? token[0] : token;

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <SetPasswordForm token={tokenValue ?? ''} />
    </div>
  );
}
