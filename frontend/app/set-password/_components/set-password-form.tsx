'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, ShieldAlert } from 'lucide-react';
import { z } from 'zod';
import { setPasswordSchema } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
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
import { useSetPassword } from '@/hooks/queries/auth/use-set-password';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { ROUTES } from '@/constants/routes';

const setPasswordFormSchema = setPasswordSchema
  .extend({ confirmPassword: z.string() })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas.',
    path: ['confirmPassword'],
  });

type SetPasswordFormValues = z.infer<typeof setPasswordFormSchema>;

export function SetPasswordForm({ token }: Readonly<{ token: string }>) {
  const router = useRouter();
  const toast = useToast();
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
        title="Lien invalide"
        description="Ce lien ne contient pas de jeton valide. Demandez-en un nouveau depuis la page mot de passe oublié."
      />
    );
  }

  const onSubmit = async ({
    confirmPassword: _confirmPassword,
    ...values
  }: SetPasswordFormValues) => {
    try {
      await mutateAsync(values);
      toast.success('Mot de passe défini. Vous pouvez vous connecter.');
      router.push(ROUTES.login);
    } catch (error) {
      toast.error(getFriendlyErrorMessage(error, 'Lien invalide ou expiré.'));
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Définir votre mot de passe</CardTitle>
        <CardDescription>Au moins 8 caractères.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mot de passe</FormLabel>
                  <FormControl>
                    <IconInput icon={Lock} type="password" autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirmer le mot de passe</FormLabel>
                  <FormControl>
                    <IconInput icon={Lock} type="password" autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Enregistrement…' : 'Définir le mot de passe'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
