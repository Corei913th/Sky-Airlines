'use client';

import type { ComponentProps } from 'react';
import { useFormContext } from 'react-hook-form';
import type { LucideIcon } from 'lucide-react';
import { IconInput } from '@/components/icon-input';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PasswordInput } from './password-input';

type AuthFieldProps = Omit<ComponentProps<typeof IconInput>, 'icon' | 'name'> & {
  name: string;
  label: string;
  icon: LucideIcon;
  password?: boolean;
};

export function AuthField({
  name,
  label,
  icon,
  password,
  ...inputProps
}: Readonly<AuthFieldProps>) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-base font-semibold">{label}</FormLabel>
          <FormControl>
            {password ? (
              <PasswordInput {...inputProps} {...field} />
            ) : (
              <IconInput icon={icon} {...inputProps} {...field} value={field.value ?? ''} />
            )}
          </FormControl>
          <FormMessage className="text-base font-medium" />
        </FormItem>
      )}
    />
  );
}
