'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { isAxiosError } from 'axios';
import { Logo } from '@/components/layout/logo';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingButton } from '@/components/ui/loading-button';
import { useSignIn } from '@/hooks/queries/auth/use-sign-in';

const FIELDS = [
  { name: 'email', autoComplete: 'username' },
  { name: 'password', autoComplete: 'current-password' },
] as const;

export function SignInForm() {
  const t = useTranslations('login');
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const login = useSignIn();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    login.mutate(credentials);
  };

  const status = isAxiosError(login.error) ? login.error.response?.status : undefined;

  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-4">
      <Logo className="mx-auto size-14" />
      <h1 className="text-center text-2xl font-semibold tracking-tight">{t('title')}</h1>
      {FIELDS.map(({ name, autoComplete }) => (
        <div key={name} className="space-y-2">
          <Label htmlFor={name}>{t(name)}</Label>
          <Input
            id={name}
            type={name}
            required
            autoComplete={autoComplete}
            value={credentials[name]}
            onChange={(e) => setCredentials({ ...credentials, [name]: e.target.value })}
          />
        </div>
      ))}
      {login.isError && (
        <p role="alert" className="text-destructive text-sm">
          {t(status === 429 ? 'tooMany' : 'refused')}
        </p>
      )}
      <LoadingButton type="submit" loading={login.isPending} className="w-full">
        {t('submit')}
      </LoadingButton>
    </form>
  );
}
