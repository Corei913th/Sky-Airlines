'use client';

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
  const { mutateAsync, isPending } = useForgotPassword();

  const sendLink = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await mutateAsync({ email });
      toast.success(`Lien envoyé à ${email}`);
    } catch (error) {
      toast.error(getFriendlyErrorMessage(error, 'Le lien n’a pas pu être envoyé. Réessayez.'));
    }
  };

  return (
    <Card className={ACCOUNT_CARD}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
          <KeyRound aria-hidden="true" className="size-5 text-primary" />
          Mot de passe
        </CardTitle>
        <CardDescription>Aucun mot de passe n’est défini sur ce compte.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={sendLink} className="space-y-4">
          <p className="text-sm">
            Nous pouvons vous envoyer un lien par e-mail pour en choisir un.
          </p>
          <FormFooter>
            <PendingButton pending={isPending} pendingLabel="Envoi…" className={FORM_BUTTON}>
              Recevoir le lien
            </PendingButton>
          </FormFooter>
        </form>
      </CardContent>
    </Card>
  );
}
