'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { ACCOUNT_ERROR } from '@sky-airlines/contracts';
import { PendingButton } from '@/components/pending-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { useChangePassword } from '@/hooks/queries/account/use-change-password';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage, type ApiError } from '@/lib/api-error';
import { useAuthContext } from '@/providers/auth-provider';
import { ACCOUNT_CARD } from './account-card';
import { FORM_BUTTON, FormFooter } from './form-footer';
import { NoPasswordNotice } from './no-password-notice';
import { PasswordFields } from './password-form-fields';
import { EMPTY, passwordFormSchema, type PasswordForm } from './password-fields';

export function PasswordCard() {
  const toast = useToast();
  const t = useTranslations('profile');
  const { user } = useAuthContext();
  const { mutateAsync, isPending } = useChangePassword();
  const [hasNoPassword, setHasNoPassword] = useState(false);
  const form = useForm<PasswordForm>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: EMPTY,
  });

  const onSubmit = async ({ currentPassword, newPassword }: PasswordForm) => {
    try {
      await mutateAsync({ currentPassword, newPassword });
      form.reset(EMPTY);
      toast.success(t('changed'));
    } catch (error) {
      const code = (error as ApiError).code;
      if (code === ACCOUNT_ERROR.NO_PASSWORD) return setHasNoPassword(true);
      if (code === ACCOUNT_ERROR.WRONG_PASSWORD) {
        const message = t('wrong');
        return form.setError('currentPassword', { message }, { shouldFocus: true });
      }
      toast.error(getFriendlyErrorMessage(error, 'failed.changePassword'));
    }
  };

  if (hasNoPassword && user) return <NoPasswordNotice email={user.email} />;

  return (
    <Card className={ACCOUNT_CARD}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{t('password')}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <PasswordFields control={form.control} />
            <FormFooter>
              <PendingButton
                pending={isPending}
                pendingLabel={t('changing')}
                className={FORM_BUTTON}
              >
                {t('change')}
              </PendingButton>
            </FormFooter>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
