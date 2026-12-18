'use client';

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
      toast.success('Demande envoyée. Consultez votre boîte mail.');
    } catch (error) {
      toast.error(
        getFriendlyErrorMessage(error, 'L’inscription n’a pas abouti. Réessayez dans un instant.'),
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
          Créer un compte
        </CardTitle>
        <CardDescription>Aucun mot de passe requis pour l&apos;instant.</CardDescription>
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
            <AuthField
              name="firstName"
              label="Prénom"
              icon={User}
              autoComplete="given-name"
              placeholder="ex. Amina"
            />
            <AuthField
              name="lastName"
              label="Nom"
              icon={User}
              autoComplete="family-name"
              placeholder="ex. Ngo"
            />
            <PendingButton pending={isPending} pendingLabel="Envoi…">
              S&apos;inscrire
              <ArrowRight aria-hidden="true" className="size-5" />
            </PendingButton>
          </form>
        </Form>
        <p className="mt-4 flex flex-wrap items-center justify-center text-base text-foreground">
          Déjà un compte ? <AuthLink href={ROUTES.login}>Se connecter</AuthLink>
        </p>
      </CardContent>
    </Card>
  );
}
