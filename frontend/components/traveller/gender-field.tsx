import { useTranslations } from 'next-intl';
import type { FieldValues, UseControllerReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FieldShell } from './field-shell';
import { GENDERS } from './traveller-messages';

type GenderFieldProps<T extends FieldValues> = Readonly<{ control: UseControllerReturn<T> }>;

export function GenderField<T extends FieldValues>({ control }: GenderFieldProps<T>) {
  const { field, fieldState } = control;
  const t = useTranslations('people');

  return (
    <FieldShell label={t('gender_')} error={fieldState.error?.message}>
      <div role="group" aria-label={t('gender_')} className="flex gap-2">
        {GENDERS.map((key, position) => (
          <Button
            key={key}
            ref={position === 0 ? field.ref : undefined}
            type="button"
            variant={field.value === key ? 'default' : 'outline'}
            aria-pressed={field.value === key}
            className="h-12 flex-1"
            onBlur={field.onBlur}
            onClick={() => field.onChange(key)}
          >
            {t(`gender.${key}`)}
          </Button>
        ))}
      </div>
    </FieldShell>
  );
}
