'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ACCOUNT_ERROR, changePasswordSchema } from '@sky-airlines/contracts';
import { PendingButton } from '@/components/pending-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useChangePassword } from '@/hooks/queries/account/use-change-password';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage, type ApiError } from '@/lib/api-error';
import { useAuthContext } from '@/providers/auth-provider';
import { NoPasswordNotice } from './no-password-notice';
import { PasswordInput } from './password-input';

const passwordFormSchema = changePasswordSchema
  .and(z.object({ confirmPassword: z.string() }))
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas.',
    path: ['confirmPassword'],
  });
type PasswordForm = z.infer<typeof passwordFormSchema>;

const EMPTY: PasswordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

const FIELDS = [
  {
    name: 'currentPassword',
    label: 'Mot de passe actuel',
    placeholder: 'Votre mot de passe actuel',
    autoComplete: 'current-password',
  },
  {
    name: 'newPassword',
    label: 'Nouveau mot de passe',
    placeholder: 'Au moins 8 caractères',
    autoComplete: 'new-password',
    hint: '8 caractères minimum',
  },
  {
    name: 'confirmPassword',
    label: 'Confirmer le nouveau mot de passe',
    placeholder: 'Retapez le nouveau mot de passe',
    autoComplete: 'new-password',
  },
] as const;

export function PasswordCard() {
  const toast = useToast();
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
      toast.success('Mot de passe modifié. Vos autres appareils ont été déconnectés.');
    } catch (error) {
      const code = (error as ApiError).code;
      if (code === ACCOUNT_ERROR.NO_PASSWORD) return setHasNoPassword(true);
      if (code === ACCOUNT_ERROR.WRONG_PASSWORD) {
        const message = 'Mot de passe actuel incorrect.';
        return form.setError('currentPassword', { message }, { shouldFocus: true });
      }
      toast.error(
        getFriendlyErrorMessage(error, 'Le mot de passe n’a pas pu être modifié. Réessayez.'),
      );
    }
  };

  if (hasNoPassword && user) return <NoPasswordNotice email={user.email} />;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mot de passe</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {FIELDS.map((item) => (
              <FormField
                key={item.name}
                control={form.control}
                name={item.name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{item.label}</FormLabel>
                    <FormControl>
                      <PasswordInput
                        {...field}
                        placeholder={item.placeholder}
                        autoComplete={item.autoComplete}
                      />
                    </FormControl>
                    {'hint' in item && <FormDescription>{item.hint}</FormDescription>}
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
            <PendingButton
              pending={isPending}
              pendingLabel="Modification…"
              className="h-11 sm:w-auto"
            >
              Changer le mot de passe
            </PendingButton>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
