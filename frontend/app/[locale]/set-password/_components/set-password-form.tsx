'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Lock, ShieldAlert } from 'lucide-react';
import { PendingButton } from '@/components/pending-button';
import { AuthField } from '../../auth/_components/auth-field';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatusCard } from '@/components/status-card';
import { Form } from '@/components/ui/form';
import { useSetPassword } from '@/hooks/queries/auth/use-set-password';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { ROUTES } from '@/constants/routes';
import {
  setPasswordFormSchema,
  type SetPasswordFormValues,
} from '../_lib/set-password-form-schema';

export function SetPasswordForm({ token }: Readonly<{ token: string }>) {
  const router = useRouter();
  const toast = useToast();
  const t = useTranslations('auth.setPassword');
  const auth = useTranslations('auth');
  const { mutateAsync, isPending } = useSetPassword();

  const form = useForm<SetPasswordFormValues>({
    resolver: zodResolver(setPasswordFormSchema),
    defaultValues: { token, password: '', confirmPassword: '' },
  });

  if (!token) {
    return (
      <StatusCard
        icon={ShieldAlert}
        tone="destructive"
        title={t('invalid')}
        description={t('invalidText')}
      />
    );
  }

  const onSubmit = async ({
    confirmPassword: _confirmPassword,
    ...values
  }: SetPasswordFormValues) => {
    try {
      await mutateAsync(values);
      toast.success(t('done'));
      router.push(ROUTES.login);
    } catch (error) {
      toast.error(getFriendlyErrorMessage(error, 'failed.setPassword'));
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle role="heading" aria-level={1}>
          {t('title')}
        </CardTitle>
        <CardDescription>{t('text')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <AuthField
              name="password"
              label={auth('password')}
              icon={Lock}
              password
              autoComplete="new-password"
              placeholder={t('text')}
            />
            <AuthField
              name="confirmPassword"
              label={t('confirm')}
              icon={Lock}
              password
              autoComplete="new-password"
              placeholder={t('again')}
            />
            <PendingButton pending={isPending} pendingLabel={t('saving')}>
              {t('submit')}
              <ArrowRight aria-hidden="true" className="size-5" />
            </PendingButton>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
