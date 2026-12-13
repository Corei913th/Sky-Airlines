'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, MailCheck, User } from 'lucide-react';
import { registerSchema, type RegisterDto } from '@sky-airlines/contracts';
import { PendingButton } from '@/components/pending-button';
import { IconInput } from '@/components/icon-input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatusCard } from '@/components/status-card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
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
        <CardTitle>Créer un compte</CardTitle>
        <CardDescription>Aucun mot de passe requis pour l&apos;instant.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <IconInput
                      icon={Mail}
                      type="email"
                      autoComplete="email"
                      placeholder="ex. amina.ngo@exemple.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prénom</FormLabel>
                  <FormControl>
                    <IconInput
                      icon={User}
                      autoComplete="given-name"
                      placeholder="ex. Amina"
                      {...field}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom</FormLabel>
                  <FormControl>
                    <IconInput
                      icon={User}
                      autoComplete="family-name"
                      placeholder="ex. Ngo"
                      {...field}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <PendingButton pending={isPending} pendingLabel="Envoi…">
              S&apos;inscrire
            </PendingButton>
          </form>
        </Form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Déjà un compte ?{' '}
          <Link href={ROUTES.login} className="text-primary hover:underline">
            Se connecter
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
