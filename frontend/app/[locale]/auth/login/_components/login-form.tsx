'use client';

import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { loginSchema, type LoginDto } from '@sky-airlines/contracts';
import { PendingButton } from '@/components/pending-button';
import { AuthLink } from '../../_components/auth-link';
import { AuthField } from '../../_components/auth-field';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { useLogin } from '@/hooks/queries/auth/use-login';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { APP_NAME } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

export function LoginForm() {
  const toast = useToast();
  const t = useTranslations('auth.login');
  const auth = useTranslations('auth');
  const { mutateAsync, isPending } = useLogin();

  const form = useForm<LoginDto>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginDto) => {
    try {
      await mutateAsync(values);
      toast.success(t('done'));
    } catch (error) {
      toast.error(getFriendlyErrorMessage(error, 'failed.login'));
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle role="heading" aria-level={1}>
          {t('title')}
        </CardTitle>
        <CardDescription>{t('text', { app: APP_NAME })}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <AuthField
              name="email"
              label={auth('email')}
              icon={Mail}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={auth('emailExample')}
            />
            <AuthField
              name="password"
              label={auth('password')}
              icon={Lock}
              password
              autoComplete="current-password"
              placeholder={auth('yourPassword')}
            />
            <PendingButton pending={isPending} pendingLabel={t('pending')}>
              {t('submit')}
              <ArrowRight aria-hidden="true" className="size-5" />
            </PendingButton>
          </form>
        </Form>
        <div className="mt-4 flex flex-col items-center">
          <AuthLink href={ROUTES.forgotPassword}>{t('forgot')}</AuthLink>
          <p className="flex flex-wrap items-center justify-center text-base text-foreground">
            {t('noAccount')} <AuthLink href={ROUTES.signup}>{t('signup')}</AuthLink>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
