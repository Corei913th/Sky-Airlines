import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Mail, Phone, Calendar, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { updateProfileSchema, UpdateProfileSchema } from '../schemas/profileSchema';
import { handleMutationError } from '@/utils/errors';
import ActionLoader from '@/components/loaders/action-loader';

interface PersonalInfoFormProps {
  user: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
    nationality?: string;
  };
  onSubmit: (data: UpdateProfileSchema) => Promise<void>;
  isLoading: boolean;
  isEditing: boolean;
  onToggleEdit: () => void;
}

const countries = [
  'Cameroun', 'France', 'États-Unis', 'Canada', 'Royaume-Uni',
  'Allemagne', 'Italie', 'Espagne', 'Belgique', 'Suisse'
];

const PersonalInfoForm: React.FC<PersonalInfoFormProps> = ({
  user,
  onSubmit,
  isLoading,
  isEditing,
  onToggleEdit,
}) => {
  const form = useForm<UpdateProfileSchema>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      dateOfBirth: user?.dateOfBirth || '',
      nationality: user?.nationality || '',
    },
  });

  const handleSubmit = async (data: UpdateProfileSchema) => {
    try {
      await onSubmit(data);
    } catch (error) {
      handleMutationError(error, 'Erreur lors de la mise à jour du profil');
    }
  };

  return (
    <Card className="p-6 relative">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-foreground">
          Informations personnelles
        </h2>
        {!isEditing ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleEdit}
          >
            Modifier
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleEdit}
              disabled={isLoading}
            >
              Annuler
            </Button>
            <Button
              size="sm"
              onClick={form.handleSubmit(handleSubmit)}
              disabled={isLoading}
            >
              Enregistrer
            </Button>
          </div>
        )}
      </div>

      <Form {...form}>
        <div className="grid md:grid-cols-2 gap-5">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold">Prénom</FormLabel>
                <FormControl>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      {...field}
                      disabled={!isEditing}
                      className="pl-10 h-11"
                      placeholder="Votre prénom"
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold">Nom</FormLabel>
                <FormControl>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      {...field}
                      disabled={!isEditing}
                      className="pl-10 h-11"
                      placeholder="Votre nom"
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-semibold">
              Adresse email
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={user?.email || ''}
                disabled
                className="pl-10 h-11 bg-muted"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              L'adresse email ne peut pas être modifiée
            </p>
          </div>

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold">Numéro de téléphone</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      {...field}
                      type="tel"
                      disabled={!isEditing}
                      className="pl-10 h-11"
                      placeholder="+33 6 12 34 56 78"
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-5 mt-5">
          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold">Date de naissance</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      {...field}
                      type="date"
                      disabled={!isEditing}
                      className="pl-10 h-11"
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="nationality"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold">Nationalité / Pays de résidence</FormLabel>
                <FormControl>
                  <Select disabled={!isEditing} onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="h-11">
                      <Globe className="w-4 h-4 mr-2 text-muted-foreground" />
                      <SelectValue placeholder="Sélectionnez un pays" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map(country => (
                        <SelectItem key={country} value={country}>
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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

export default PersonalInfoForm;