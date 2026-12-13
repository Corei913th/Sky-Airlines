import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { updatePasswordSchema, UpdatePasswordSchema } from '../schemas/profileSchema';
import { handleMutationError } from '@/utils/errors';
import { toast } from 'sonner';
import ActionLoader from '@/components/loaders/action-loader';

interface PasswordChangeFormProps {
  onSubmit: (data: UpdatePasswordSchema) => Promise<void>;
  isLoading: boolean;
}

const PasswordChangeForm: React.FC<PasswordChangeFormProps> = ({
  onSubmit,
  isLoading,
}) => {
  const [showForm, setShowForm] = useState(false);

  const form = useForm<UpdatePasswordSchema>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const handleSubmit = async (data: UpdatePasswordSchema) => {
    try {
      await onSubmit(data);
      setShowForm(false);
      form.reset();
      toast.success('Mot de passe changé avec succès');
    } catch (error) {
      handleMutationError(error, 'Erreur lors du changement de mot de passe');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    form.reset();
  };

  if (!showForm) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-foreground mb-1">
              Sécurité du compte
            </h2>
            <p className="text-sm text-muted-foreground">
              Gérez votre mot de passe et vos paramètres de sécurité
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={() => setShowForm(true)}
        >
          <Lock className="w-4 h-4 mr-2" />
          Changer mon mot de passe
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-6 relative">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-foreground mb-1">
            Sécurité du compte
          </h2>
          <p className="text-sm text-muted-foreground">
            Gérez votre mot de passe et vos paramètres de sécurité
          </p>
        </div>
      </div>

      <Form {...form}>
        <div className="space-y-4 pt-4 border-t border-border">
          <FormField
            control={form.control}
            name="currentPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold">Mot de passe actuel</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="password"
                    className="h-11"
                    placeholder="Votre mot de passe actuel"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold">Nouveau mot de passe</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="password"
                    className="h-11"
                    placeholder="Votre nouveau mot de passe"
                  />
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
                <FormLabel className="text-sm font-semibold">Confirmer le nouveau mot de passe</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="password"
                    className="h-11"
                    placeholder="Confirmez votre nouveau mot de passe"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isLoading}
            >
              Annuler
            </Button>
            <Button
              onClick={form.handleSubmit(handleSubmit)}
              disabled={isLoading}
            >
              <Save className="w-4 h-4 mr-2" />
              Enregistrer le nouveau mot de passe
            </Button>
          </div>
        </div>
      </Form>
      <ActionLoader isLoading={isLoading} message="Changement de mot de passe..." />
    </Card>
  );
};

export default PasswordChangeForm;