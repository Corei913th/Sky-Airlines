import type { FieldValues, UseControllerReturn } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { FieldShell } from './field-shell';
import { NAME_RULE } from './traveller-messages';

type NameFieldProps<T extends FieldValues> = Readonly<{
  id: string;
  label: string;
  placeholder: string;
  autoComplete: 'given-name' | 'family-name';
  control: UseControllerReturn<T>;
}>;

export function NameField<T extends FieldValues>(props: NameFieldProps<T>) {
  const { id, label, placeholder, autoComplete, control } = props;
  const { field, fieldState } = control;

  return (
    <FieldShell label={label} htmlFor={id} hint={NAME_RULE} error={fieldState.error?.message}>
      <Input
        {...field}
        id={id}
        value={(field.value as string | undefined) ?? ''}
        maxLength={20}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(fieldState.error)}
        className="h-11"
      />
    </FieldShell>
  );
}
