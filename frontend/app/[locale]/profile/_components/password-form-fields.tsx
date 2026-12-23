import type { Control } from 'react-hook-form';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { FIELDS, type PasswordForm } from './password-fields';
import { PasswordInput } from './password-input';

export function PasswordFields({ control }: Readonly<{ control: Control<PasswordForm> }>) {
  return FIELDS.map((item) => (
    <FormField
      key={item.name}
      control={control}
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
  ));
}
