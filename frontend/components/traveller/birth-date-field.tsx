import { useTranslations } from 'next-intl';
import { Fragment } from 'react';
import type { FieldValues, UseControllerReturn } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { BirthCalendar } from './birth-calendar';
import { FieldShell } from './field-shell';

// Everything that is not a digit is dropped as the traveller types.
const NON_DIGITS = /\D/g;

// The value is `YYYY-MM-DD`; the three boxes show it day first, as people write it.
const PARTS = [
  { index: 2, name: 'day', maxLength: 2 },
  { index: 1, name: 'month', maxLength: 2 },
  { index: 0, name: 'year', maxLength: 4 },
] as const;

function replacePart(parts: string[], index: number, typed: string, padSingleDigit: boolean) {
  const next = [parts[0] ?? '', parts[1] ?? '', parts[2] ?? ''];
  const digits = typed.replace(NON_DIGITS, '');
  next[index] = padSingleDigit && index > 0 && digits.length === 1 ? `0${digits}` : digits;
  return next.every((part) => !part) ? undefined : next.join('-');
}

type BirthDateFieldProps<T extends FieldValues> = Readonly<{
  id: string;
  control: UseControllerReturn<T>;
  /** Year the calendar opens on while no date is typed. */
  yearHint: number;
}>;

export function BirthDateField<T extends FieldValues>({
  id,
  control,
  yearHint,
}: BirthDateFieldProps<T>) {
  const { field, fieldState } = control;
  const t = useTranslations('people');
  const parts = (typeof field.value === 'string' ? field.value : '').split('-');

  return (
    <FieldShell
      label={t('birthDate')}
      htmlFor={id}
      hint={t('birthHint')}
      error={fieldState.error?.message}
    >
      <div className="flex items-center gap-2">
        <div className="grid flex-1 grid-cols-[1fr_auto_1fr_auto_1.5fr] items-center gap-2 text-muted-foreground">
          {PARTS.map((part, position) => (
            <Fragment key={part.name}>
              {position > 0 && <span aria-hidden>/</span>}
              <Input
                id={position === 0 ? id : undefined}
                ref={position === 0 ? field.ref : undefined}
                inputMode="numeric"
                maxLength={part.maxLength}
                placeholder={t(part.name)}
                aria-label={t(`${part.name}Label`)}
                aria-invalid={Boolean(fieldState.error)}
                className="text-center text-foreground"
                value={parts[part.index] ?? ''}
                onChange={(e) =>
                  field.onChange(replacePart(parts, part.index, e.target.value, false))
                }
                onBlur={(e) => {
                  field.onChange(replacePart(parts, part.index, e.target.value, true));
                  field.onBlur();
                }}
              />
            </Fragment>
          ))}
        </div>
        <BirthCalendar
          value={typeof field.value === 'string' ? field.value : undefined}
          year={yearHint}
          onPick={field.onChange}
        />
      </div>
    </FieldShell>
  );
}
