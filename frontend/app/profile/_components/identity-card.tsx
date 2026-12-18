'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BadgeCheck, Loader2 } from 'lucide-react';
import { updateProfileSchema, type UpdateProfileDto } from '@sky-airlines/contracts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { Input } from '@/components/ui/input';
import { useUpdateProfile } from '@/hooks/queries/account/use-update-profile';
import { useToast } from '@/hooks/use-toast';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { useAuthContext } from '@/providers/auth-provider';

const NAME_FIELDS = [
  { name: 'firstName', label: 'Prénom', placeholder: 'ex. Marie', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Nom', placeholder: 'ex. Ndongo', autoComplete: 'family-name' },
] as const;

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
    <Card>
      <CardHeader>
        <CardTitle>Informations</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {NAME_FIELDS.map(({ name, label, placeholder, autoComplete }) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ''}
                          placeholder={placeholder}
                          autoComplete={autoComplete}
                          className="h-11"
                        />
                      </FormControl>
                      <FormDescription>1 à 50 caractères</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>
            <div className="grid gap-2">
              <p className="text-sm font-medium">Adresse e-mail</p>
              <div className="flex min-h-11 items-center gap-2 rounded-lg bg-muted/50 px-3 text-sm">
                <span className="truncate">{user?.email}</span>
                {user?.emailVerified && (
                  <Badge variant="secondary">
                    <BadgeCheck aria-hidden="true" />
                    Vérifiée
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                Votre adresse e-mail ne peut pas être modifiée.
              </p>
            </div>
            <Button type="submit" className="h-11 sm:w-auto" disabled={!isDirty || isPending}>
              {isPending && <Loader2 aria-hidden="true" className="animate-spin" />}
              {isPending ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
