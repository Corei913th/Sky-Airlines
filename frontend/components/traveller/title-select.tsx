import type { FieldValues, UseControllerReturn } from 'react-hook-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FieldShell } from './field-shell';
import { TITLE_LABELS } from './traveller-messages';

type TitleKey = keyof typeof TITLE_LABELS;
type TitleSelectProps<T extends FieldValues> = Readonly<{
  id: string;
  control: UseControllerReturn<T>;
}>;

export function TitleSelect<T extends FieldValues>({ id, control }: TitleSelectProps<T>) {
  const { field, fieldState } = control;
  const value = (field.value as TitleKey | undefined) ?? null;

  return (
    <FieldShell label="Civilité" htmlFor={id} error={fieldState.error?.message}>
      <Select value={value} onValueChange={(next) => field.onChange(next ?? undefined)}>
        <SelectTrigger
          ref={field.ref}
          id={id}
          onBlur={field.onBlur}
          aria-invalid={Boolean(fieldState.error)}
          className="h-11 w-full"
        >
          <SelectValue>
            {(selected: TitleKey | null) => (selected ? TITLE_LABELS[selected] : 'Civilité')}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {Object.entries(TITLE_LABELS).map(([key, label]) => (
            <SelectItem key={key} value={key}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  );
}
