import type { Control } from 'react-hook-form';
import type { UpdateProfileDto } from '@sky-airlines/contracts';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

const NAME_FIELDS = [
  { name: 'firstName', label: 'Prénom', placeholder: 'ex. Marie', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Nom', placeholder: 'ex. Ndongo', autoComplete: 'family-name' },
] as const;

export function IdentityNameFields({ control }: Readonly<{ control: Control<UpdateProfileDto> }>) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {NAME_FIELDS.map(({ name, label, placeholder, autoComplete }) => (
        <FormField
          key={name}
          control={control}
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
                  className="h-12 md:h-11"
                />
              </FormControl>
              <FormDescription>1 à 50 caractères</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      ))}
    </div>
  );
}
