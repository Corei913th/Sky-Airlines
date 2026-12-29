'use client';

import { TRAVELLER_NAME_REGEX } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { useController } from 'react-hook-form';
import type { Control, FieldPath, FieldValues } from 'react-hook-form';
import { BirthDateField } from './birth-date-field';
import { GenderField } from './gender-field';
import { NameField } from './name-field';
import { TitleSelect } from './title-select';
import { isPossibleBirthDate } from './is-possible-birth-date';
import { MISSING } from './traveller-messages';

// Age assumed for the calendar's first view when the caller knows nothing about the traveller.
const DEFAULT_AGE = 30;

export type TravellerField = 'title' | 'firstName' | 'lastName' | 'dateOfBirth' | 'gender';

type TravellerFieldsProps<T extends FieldValues> = Readonly<{
  control: Control<T>;
  /** Path of the traveller inside the form, e.g. `passengers.0`; empty when the form is the traveller. */
  prefix?: string;
  /** A booking needs title, birth date and sex; a saved profile may leave them out. */
  requireAll: boolean;
  /** Fields the traveller already has (a saved profile): not drawn, but still validated and submitted. */
  hide?: readonly TravellerField[];
  /** Year the birth-date calendar opens on; defaults to thirty years ago. */
  birthYearHint?: number;
}>;

/** The five fields of a traveller. Validation is built in (message keys): do not add a resolver for them. */
export function TravellerFields<T extends FieldValues>(props: TravellerFieldsProps<T>) {
  const { control, prefix = '', requireAll, hide = [], birthYearHint } = props;
  const shown = (field: TravellerField) => !hide.includes(field);
  const id = useId();
  const t = useTranslations('people');
  const path = (key: string) => (prefix ? `${prefix}.${key}` : key) as FieldPath<T>;
  const required = (key: keyof typeof MISSING, needed: boolean) => (needed ? MISSING[key] : false);
  const nameRules = (key: 'firstName' | 'lastName') => ({
    required: MISSING[key],
    pattern: { value: TRAVELLER_NAME_REGEX, message: 'travellerName' },
  });

  const title = useController({
    control,
    name: path('title'),
    rules: { required: required('title', requireAll) },
  });
  const firstName = useController({
    control,
    name: path('firstName'),
    rules: nameRules('firstName'),
  });
  const lastName = useController({ control, name: path('lastName'), rules: nameRules('lastName') });
  const birthDate = useController({
    control,
    name: path('dateOfBirth'),
    rules: {
      required: required('dateOfBirth', requireAll),
      validate: (value) => !value || isPossibleBirthDate(value as string) || 'birthDate',
    },
  });
  const gender = useController({
    control,
    name: path('gender'),
    rules: { required: required('gender', requireAll) },
  });

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {shown('title') && <TitleSelect id={`${id}-title`} control={title} />}
        {shown('gender') && <GenderField control={gender} />}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {shown('firstName') && (
          <NameField
            id={`${id}-first`}
            label={t('firstName')}
            placeholder={t('firstNameExample')}
            autoComplete="given-name"
            control={firstName}
          />
        )}
        {shown('lastName') && (
          <NameField
            id={`${id}-last`}
            label={t('lastName')}
            placeholder={t('lastNameExample')}
            autoComplete="family-name"
            control={lastName}
          />
        )}
      </div>
      {shown('dateOfBirth') && (
        <BirthDateField
          id={`${id}-birth`}
          control={birthDate}
          yearHint={birthYearHint ?? new Date().getFullYear() - DEFAULT_AGE}
        />
      )}
    </div>
  );
}
