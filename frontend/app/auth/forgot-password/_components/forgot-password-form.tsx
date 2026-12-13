'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, MailCheck } from 'lucide-react';
import { forgotPasswordSchema, type ForgotPasswordDto } from '@sky-airlines/contracts';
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
        <CardTitle>Mot de passe oublié</CardTitle>
        <CardDescription>Recevez un lien pour (re)définir votre mot de passe.</CardDescription>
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
            <PendingButton pending={isPending} pendingLabel="Envoi…">
              Envoyer le lien
            </PendingButton>
          </form>
        </Form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          <Link href={ROUTES.login} className="text-primary hover:underline">
            Retour à la connexion
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
