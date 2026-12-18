import type { FieldValues, UseControllerReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FieldShell } from './field-shell';
import { GENDER_LABELS } from './traveller-messages';

type GenderFieldProps<T extends FieldValues> = Readonly<{ control: UseControllerReturn<T> }>;

export function GenderField<T extends FieldValues>({ control }: GenderFieldProps<T>) {
  const { field, fieldState } = control;

  return (
    <FieldShell label="Sexe" error={fieldState.error?.message}>
      <div role="group" aria-label="Sexe" className="flex gap-2">
        {Object.entries(GENDER_LABELS).map(([key, label], position) => (
          <Button
            key={key}
            ref={position === 0 ? field.ref : undefined}
            type="button"
            variant={field.value === key ? 'default' : 'outline'}
            aria-pressed={field.value === key}
            className="h-11 flex-1"
            onBlur={field.onBlur}
            onClick={() => field.onChange(key)}
          >
            {label}
          </Button>
        ))}
      </div>
    </FieldShell>
  );
}
