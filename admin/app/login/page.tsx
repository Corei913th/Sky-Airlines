'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { isAxiosError } from 'axios';
import type { ApiResponse } from '@sky-airlines/contracts';
import { Preferences } from '@/components/preferences';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { adminApi } from '@/lib/admin-api';
import { apiClient, setAccessToken } from '@/lib/api-client';
import { isStaff, SESSION_KEY } from '@/lib/session';

async function signIn(credentials: { email: string; password: string }) {
  const { data } = await apiClient.post<ApiResponse<{ accessToken: string }>>(
    '/auth/login',
    credentials,
  );
  setAccessToken(data.data?.accessToken ?? null);
  const user = await adminApi.me();
  if (isStaff(user)) return user;

  // A customer's account is signed out at once: no session of theirs stays here.
  await apiClient.post('/auth/logout');
  setAccessToken(null);
  return null;
}

export default function LoginPage() {
  const t = useTranslations('login');
  const router = useRouter();
  const queryClient = useQueryClient();
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const login = useMutation({
    mutationFn: signIn,
    onSuccess: (user) => {
      if (!user) return;
      queryClient.setQueryData(SESSION_KEY, user);
      router.replace('/');
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    login.mutate(credentials);
  };

  const status = isAxiosError(login.error) ? login.error.response?.status : undefined;
  const failure = status === 429 ? t('tooMany') : t('refused');

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-xl border p-6">
        <div>
          <h1 className="font-heading text-2xl font-bold">{t('title')}</h1>
          <p className="text-muted-foreground">{t('text')}</p>
        </div>
        {(['email', 'password'] as const).map((field) => (
          <label key={field} className="block space-y-2">
            <span className="text-sm font-medium">{t(field)}</span>
            <Input
              type={field}
              required
              autoComplete={field === 'email' ? 'username' : 'current-password'}
              value={credentials[field]}
              onChange={(e) => setCredentials({ ...credentials, [field]: e.target.value })}
            />
          </label>
        ))}
        {login.isError && (
          <p role="alert" className="text-sm text-destructive">
            {failure}
          </p>
        )}
        {login.isSuccess && !login.data && (
          <p role="alert" className="text-sm text-destructive">
            {t('notStaff')}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {t('submit')}
        </Button>
      </form>
      <Preferences />
    </main>
  );
}
