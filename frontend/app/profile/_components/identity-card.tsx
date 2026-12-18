'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { updateProfileSchema, type UpdateProfileDto } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { useUpdateProfile } from '@/hooks/queries/account/use-update-profile';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { useAuthContext } from '@/providers/auth-provider';
import { ACCOUNT_CARD } from './account-card';
import { FORM_BUTTON, FormFooter } from './form-footer';
import { IdentityEmail } from './identity-email';
import { IdentityNameFields } from './identity-name-fields';

export function IdentityCard() {
  const toast = useToast();
  const { user } = useAuthContext();
  const { mutateAsync, isPending } = useUpdateProfile();
  const form = useForm<UpdateProfileDto>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { firstName: user?.firstName ?? '', lastName: user?.lastName ?? '' },
  });
  const { dirtyFields, isDirty } = form.formState;

  const onSubmit = async (values: UpdateProfileDto) => {
    const changes: UpdateProfileDto = {};
    if (dirtyFields.firstName) changes.firstName = values.firstName;
    if (dirtyFields.lastName) changes.lastName = values.lastName;
    try {
      const saved = await mutateAsync(changes);
      form.reset({ firstName: saved.firstName ?? '', lastName: saved.lastName ?? '' });
      toast.success('Informations enregistrées');
    } catch (error) {
      toast.error(
        getFriendlyErrorMessage(
          error,
          'Vos informations n’ont pas pu être enregistrées. Réessayez.',
        ),
      );
    }
  };

  return (
    <Card className={ACCOUNT_CARD}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Informations</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <IdentityNameFields control={form.control} />
            <IdentityEmail user={user} />
            <FormFooter sticky={isDirty}>
              <Button type="submit" className={FORM_BUTTON} disabled={!isDirty || isPending}>
                {isPending && <Loader2 aria-hidden="true" className="animate-spin" />}
                {isPending ? 'Enregistrement…' : 'Enregistrer'}
              </Button>
            </FormFooter>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
