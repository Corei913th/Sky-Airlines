'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Lock } from 'lucide-react';
import { loginSchema, type LoginDto } from '@sky-airlines/contracts';
import { PendingButton } from '@/components/pending-button';
import { IconInput } from '@/components/icon-input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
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
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mot de passe</FormLabel>
                  <FormControl>
                    <IconInput
                      icon={Lock}
                      type="password"
                      autoComplete="current-password"
                      placeholder="Votre mot de passe"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <PendingButton pending={isPending} pendingLabel="Connexion…">
              Se connecter
            </PendingButton>
          </form>
        </Form>
        <div className="mt-6 space-y-2 text-center text-sm text-muted-foreground">
          <p>
            <Link href={ROUTES.forgotPassword} className="text-primary hover:underline">
              Mot de passe oublié ?
            </Link>
          </p>
          <p>
            Pas encore de compte ?{' '}
            <Link href={ROUTES.signup} className="text-primary hover:underline">
              S&apos;inscrire
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
