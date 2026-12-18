'use client';

import { useRouter } from 'next/navigation';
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
import { returnPath } from '../_lib/return-path';

export function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const { mutateAsync, isPending } = useLogin();

  const form = useForm<LoginDto>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginDto) => {
    try {
      await mutateAsync(values);
      toast.success('Vous êtes connecté.');
      router.push(returnPath() ?? ROUTES.home);
    } catch (error) {
      toast.error(
        getFriendlyErrorMessage(error, 'La connexion n’a pas abouti. Réessayez dans un instant.', {
          401: 'Email ou mot de passe incorrect.',
        }),
      );
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Connexion</CardTitle>
        <CardDescription>Accédez à votre compte {APP_NAME}.</CardDescription>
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
              name="password"
              label="Mot de passe"
              icon={Lock}
              password
              autoComplete="current-password"
              placeholder="Votre mot de passe"
            />
            <PendingButton pending={isPending} pendingLabel="Connexion…">
              Se connecter
              <ArrowRight aria-hidden="true" className="size-5" />
            </PendingButton>
          </form>
        </Form>
        <div className="mt-4 flex flex-col items-center">
          <AuthLink href={ROUTES.forgotPassword}>Mot de passe oublié ?</AuthLink>
          <p className="flex flex-wrap items-center justify-center text-base text-foreground">
            Pas encore de compte ? <AuthLink href={ROUTES.signup}>S&apos;inscrire</AuthLink>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
