import { useTranslations } from 'next-intl';
import type { FieldValues, UseControllerReturn } from 'react-hook-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FieldShell } from './field-shell';
import { TITLES } from './traveller-messages';

type TitleKey = (typeof TITLES)[number];
type TitleSelectProps<T extends FieldValues> = Readonly<{
  id: string;
  control: UseControllerReturn<T>;
}>;

export function TitleSelect<T extends FieldValues>({ id, control }: TitleSelectProps<T>) {
  const { field, fieldState } = control;
  const t = useTranslations('people');
  const value = (field.value as TitleKey | undefined) ?? null;

  return (
    <FieldShell label={t('title_')} htmlFor={id} error={fieldState.error?.message}>
      <Select value={value} onValueChange={(next) => field.onChange(next ?? undefined)}>
        <SelectTrigger
          ref={field.ref}
          id={id}
          onBlur={field.onBlur}
          aria-invalid={Boolean(fieldState.error)}
          className="w-full"
        >
          <SelectValue>
            {(selected: TitleKey | null) => (selected ? t(`title.${selected}`) : t('title_'))}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {TITLES.map((key) => (
            <SelectItem key={key} value={key}>
              {t(`title.${key}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  );
}
