'use client';

import { useTranslations } from 'next-intl';
import { KeyRound } from 'lucide-react';
import { PendingButton } from '@/components/pending-button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useForgotPassword } from '@/hooks/queries/auth/use-forgot-password';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { ACCOUNT_CARD } from './account-card';
import { FORM_BUTTON, FormFooter } from './form-footer';

export function NoPasswordNotice({ email }: Readonly<{ email: string }>) {
  const toast = useToast();
  const t = useTranslations('profile');
  const { mutateAsync, isPending } = useForgotPassword();

  const sendLink = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await mutateAsync({ email });
      toast.success(t('linkSent', { email }));
    } catch (error) {
      toast.error(getFriendlyErrorMessage(error, 'failed.passwordLink'));
    }
  };

  return (
    <Card className={ACCOUNT_CARD}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
          <KeyRound aria-hidden="true" className="size-5 text-primary" />
          {t('password')}
        </CardTitle>
        <CardDescription>{t('noPassword')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={sendLink} className="space-y-4">
          <p className="text-sm">{t('sendLinkText')}</p>
          <FormFooter>
            <PendingButton pending={isPending} pendingLabel={t('sending')} className={FORM_BUTTON}>
              {t('getLink')}
            </PendingButton>
          </FormFooter>
        </form>
      </CardContent>
    </Card>
  );
}
