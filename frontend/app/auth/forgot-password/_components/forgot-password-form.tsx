'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, MailCheck, Send } from 'lucide-react';
import { forgotPasswordSchema, type ForgotPasswordDto } from '@sky-airlines/contracts';
import { PendingButton } from '@/components/pending-button';
import { AuthField } from '../../_components/auth-field';
import { AuthLink } from '../../_components/auth-link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatusCard } from '@/components/status-card';
import { Form } from '@/components/ui/form';
import { useForgotPassword } from '@/hooks/queries/auth/use-forgot-password';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { ROUTES } from '@/constants/routes';

export function ForgotPasswordForm() {
  const toast = useToast();
  const { mutateAsync, isPending } = useForgotPassword();
  const [sent, setSent] = useState(false);

  const form = useForm<ForgotPasswordDto>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordDto) => {
    try {
      await mutateAsync(values);
      setSent(true);
      toast.success('Demande envoyée. Consultez votre boîte mail.');
    } catch (error) {
      toast.error(
        getFriendlyErrorMessage(error, 'La demande n’a pas abouti. Réessayez dans un instant.'),
      );
    }
  };

  if (sent) {
    return (
      <StatusCard
        icon={MailCheck}
        title="Vérifiez votre boîte mail"
        description="Si cette adresse existe, un lien pour définir votre mot de passe vient de vous être envoyé. Le lien est valable une heure."
      />
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle role="heading" aria-level={1}>
          Mot de passe oublié
        </CardTitle>
        <CardDescription>Recevez un lien pour (re)définir votre mot de passe.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <AuthField
              name="email"
              label="Email"
              icon={Mail}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="ex. amina.ngo@exemple.com"
            />
            <PendingButton pending={isPending} pendingLabel="Envoi…">
              Envoyer le lien
              <Send aria-hidden="true" className="size-5" />
            </PendingButton>
          </form>
        </Form>
        <p className="mt-4 flex justify-center">
          <AuthLink href={ROUTES.login}>Retour à la connexion</AuthLink>
        </p>
      </CardContent>
    </Card>
  );
}
