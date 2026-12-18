'use client';

import { useController, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { FieldShell } from '@/components/traveller/field-shell';
import type { BookingFormValues } from '../_lib/booking-form';
import { PhoneField } from './phone-field';
import { SectionCard } from './section-card';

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
    <SectionCard
      step={2}
      title="Contact"
      hint="La compagnie et Sky Airlines vous écrivent à ces coordonnées."
    >
      <div className="grid items-start gap-4 md:grid-cols-2">
        <FieldShell
          label="Adresse e-mail"
          htmlFor="contact-email"
          error={fieldState.error?.message}
        >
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
      </div>
    </SectionCard>
  );
}
