'use client';

import { useTranslations } from 'next-intl';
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
  const t = useTranslations('profile');

  return FIELDS.map((item) => (
    <FormField
      key={item.name}
      control={control}
      name={item.name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t(item.label)}</FormLabel>
          <FormControl>
            <PasswordInput
              {...field}
              placeholder={t(item.placeholder)}
              autoComplete={item.autoComplete}
            />
          </FormControl>
          {'hint' in item && <FormDescription>{t(item.hint)}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  ));
}
