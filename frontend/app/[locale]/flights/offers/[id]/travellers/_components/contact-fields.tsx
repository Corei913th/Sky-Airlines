'use client';

import { useTranslations } from 'next-intl';
import { useController, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { FieldShell } from '@/components/traveller/field-shell';
import type { BookingFormValues } from '../_lib/booking-form';
import { PhoneField } from './phone-field';
import { SectionCard } from './section-card';

// Something before the @, a domain, a dot and an ending, with no space.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactFields() {
  const t = useTranslations('travellers');
  const { control } = useFormContext<BookingFormValues>();
  const { field, fieldState } = useController({
    control,
    name: 'email',
    rules: {
      required: 'emailRequired',
      pattern: { value: EMAIL_PATTERN, message: 'email' },
    },
  });

  return (
    <SectionCard step={2} title={t('contact')} hint={t('contactHint')}>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <FieldShell label={t('email')} htmlFor="contact-email" error={fieldState.error?.message}>
          <Input
            {...field}
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder={t('emailExample')}
            aria-invalid={Boolean(fieldState.error)}
          />
        </FieldShell>
        <PhoneField />
      </div>
    </SectionCard>
  );
}
