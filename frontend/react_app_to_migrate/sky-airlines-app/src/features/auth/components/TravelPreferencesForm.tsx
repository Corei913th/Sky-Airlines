import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plane, Utensils, CreditCard, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { updateProfileSchema, UpdateProfileSchema } from '../schemas/profileSchema';
import { handleMutationError } from '@/utils/errors';
import ActionLoader from '@/components/loaders/action-loader';

interface TravelPreferencesFormProps {
  user: {
    preferredClass?: string;
    mealPreference?: string;
    loyaltyNumber?: string;
    specialRequests?: string;
  };
  onSubmit: (data: UpdateProfileSchema) => Promise<void>;
  isLoading: boolean;
}

const TravelPreferencesForm: React.FC<TravelPreferencesFormProps> = ({
  user,
  onSubmit,
  isLoading,
}) => {
  const form = useForm<UpdateProfileSchema>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      preferredClass: (user?.preferredClass as "economy" | "premium" | "business" | "first") || 'economy',
      mealPreference: (user?.mealPreference as "standard" | "vegetarian" | "vegan" | "halal" | "kosher" | "gluten-free") || 'standard',
      loyaltyNumber: user?.loyaltyNumber || '',
      specialRequests: user?.specialRequests || '',
    },
  });

  const handleSubmit = async (data: UpdateProfileSchema) => {
    try {
      await onSubmit(data);
    } catch (error) {
      handleMutationError(error, 'Erreur lors de la mise à jour des préférences');
    }
  };

  return (
    <Card className="p-6 relative">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-foreground">
          Préférences de voyage
        </h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => form.reset()}
            disabled={isLoading}
          >
            <X className="w-4 h-4 mr-2" />
            Annuler
          </Button>
          <Button
            size="sm"
            onClick={form.handleSubmit(handleSubmit)}
            disabled={isLoading}
          >
            <Save className="w-4 h-4 mr-2" />
            Enregistrer
          </Button>
        </div>
      </div>

      <Form {...form}>
        <div className="space-y-5">
          <div className='grid grid-cols-2 w-full gap-3'>
            <FormField
              control={form.control}
              name="preferredClass"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold">Classe préférée</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-11 w-full">
                        <Plane className="w-4 h-4 mr-2 text-muted-foreground" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="economy">Économique</SelectItem>
                        <SelectItem value="premium">Premium Économique</SelectItem>
                        <SelectItem value="business">Classe Affaires</SelectItem>
                        <SelectItem value="first">Première Classe</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mealPreference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold">Préférences alimentaires</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-11 w-full">
                        <Utensils className="w-4 h-4 mr-2 text-muted-foreground" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Repas standard</SelectItem>
                        <SelectItem value="vegetarian">Végétarien</SelectItem>
                        <SelectItem value="vegan">Vegan</SelectItem>
                        <SelectItem value="halal">Halal</SelectItem>
                        <SelectItem value="kosher">Kasher</SelectItem>
                        <SelectItem value="gluten-free">Sans gluten</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="loyaltyNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold">Numéro de fidélité compagnie aérienne</FormLabel>
                <FormControl>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      {...field}
                      placeholder="Ex: RAM123456789"
                      className="pl-10 h-11"
                    />
                  </div>
                </FormControl>
                <FormMessage />
                <p className="text-xs text-muted-foreground">
                  Utilisé pour cumuler des points sur vos vols éligibles
                </p>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="specialRequests"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold">Demandes spéciales (optionnel)</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Ex: Besoin d'assistance, siège côté fenêtre..."
                    className="min-h-24"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </Form>
      <ActionLoader isLoading={isLoading} message="Mise à jour en cours..." />
    </Card>
  );
};

export default TravelPreferencesForm;