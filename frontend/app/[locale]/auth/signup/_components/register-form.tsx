'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Mail, MailCheck, User } from 'lucide-react';
import { registerSchema, type RegisterDto } from '@sky-airlines/contracts';
import { PendingButton } from '@/components/pending-button';
import { AuthField } from '../../_components/auth-field';
import { AuthLink } from '../../_components/auth-link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatusCard } from '@/components/status-card';
import { Form } from '@/components/ui/form';
import { useRegister } from '@/hooks/queries/auth/use-register';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { ROUTES } from '@/constants/routes';

export function RegisterForm() {
  const toast = useToast();
  const t = useTranslations('auth.signup');
  const auth = useTranslations('auth');
  const { mutateAsync, isPending } = useRegister();
  const [sent, setSent] = useState(false);

  const form = useForm<RegisterDto>({
    resolver: zodResolver(registerSchema),
    // firstName/lastName stay undefined (not '') in form state — registerSchema itself
    // treats a blank optional name as "not provided", nothing to normalize before sending.
    defaultValues: { email: '', firstName: undefined, lastName: undefined },
  });

  const onSubmit = async (values: RegisterDto) => {
    try {
      await mutateAsync(values);
      setSent(true);
      toast.success(auth('sent'));
    } catch (error) {
      toast.error(getFriendlyErrorMessage(error, 'failed.signup'));
    }
  };

  if (sent) {
    return (
      <StatusCard icon={MailCheck} title={auth('checkInbox')} description={auth('linkSent')} />
    );
  }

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
              name="email"
              label={auth('email')}
              icon={Mail}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={auth('emailExample')}
            />
            <AuthField
              name="firstName"
              label={t('firstName')}
              icon={User}
              autoComplete="given-name"
              placeholder={t('firstNameExample')}
            />
            <AuthField
              name="lastName"
              label={t('lastName')}
              icon={User}
              autoComplete="family-name"
              placeholder={t('lastNameExample')}
            />
            <PendingButton pending={isPending} pendingLabel={auth('sending')}>
              {t('submit')}
              <ArrowRight aria-hidden="true" className="size-5" />
            </PendingButton>
          </form>
        </Form>
        <p className="mt-4 flex flex-wrap items-center justify-center text-base text-foreground">
          {t('already')} <AuthLink href={ROUTES.login}>{t('login')}</AuthLink>
        </p>
      </CardContent>
    </Card>
  );
}
