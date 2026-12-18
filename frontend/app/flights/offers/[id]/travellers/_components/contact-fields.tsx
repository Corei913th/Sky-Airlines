'use client';

import { useController, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { FieldShell } from '@/components/traveller/field-shell';
import type { BookingFormValues } from '../_lib/booking-form';
import { PhoneField } from './phone-field';

// Something before the @, a domain, a dot and an ending, with no space.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactFields() {
  const { control } = useFormContext<BookingFormValues>();
  const { field, fieldState } = useController({
    control,
    name: 'email',
    rules: {
      required: 'Indiquez votre adresse e-mail.',
      pattern: { value: EMAIL_PATTERN, message: 'Cette adresse e-mail semble incorrecte.' },
    },
  });

  return (
    <fieldset className="grid gap-4 rounded-xl border bg-card p-4 sm:p-5">
      <legend className="px-1 text-sm font-semibold">Contact</legend>
      <p className="text-sm text-muted-foreground">
        La compagnie et Sky Airlines vous écrivent à ces coordonnées.
      </p>
      <FieldShell label="Adresse e-mail" htmlFor="contact-email" error={fieldState.error?.message}>
        <Input
          {...field}
          id="contact-email"
          type="email"
          autoComplete="email"
          placeholder="ex. marie@exemple.com"
          aria-invalid={Boolean(fieldState.error)}
          className="h-11"
        />
      </FieldShell>
      <PhoneField />
    </fieldset>
  );
}
