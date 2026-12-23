'use client';

import { useTranslations } from 'next-intl';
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
  {
    name: 'firstName',
    label: 'firstName',
    placeholder: 'firstNameExample',
    autoComplete: 'given-name',
  },
  {
    name: 'lastName',
    label: 'lastName',
    placeholder: 'lastNameExample',
    autoComplete: 'family-name',
  },
] as const;

export function IdentityNameFields({ control }: Readonly<{ control: Control<UpdateProfileDto> }>) {
  const t = useTranslations('profile');
  const people = useTranslations('people');
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {NAME_FIELDS.map(({ name, label, placeholder, autoComplete }) => (
        <FormField
          key={name}
          control={control}
          name={name}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{people(label)}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ''}
                  placeholder={people(placeholder)}
                  autoComplete={autoComplete}
                  className="h-12"
                />
              </FormControl>
              <FormDescription>{t('nameLength')}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      ))}
    </div>
  );
}
