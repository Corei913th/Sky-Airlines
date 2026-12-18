'use client';

import { useId, type ChangeEvent, type FocusEvent, type ReactNode } from 'react';
import {
  useController,
  type Control,
  type FieldError,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import type { PassengerTitle } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const TITLES: Array<[Exclude<PassengerTitle, 'MS'>, string]> = [
  ['MR', 'Monsieur'],
  ['MRS', 'Madame'],
  ['MISS', 'Mademoiselle'],
  ['DR', 'Docteur'],
];
const GENDERS = [
  ['MALE', 'Homme'],
  ['FEMALE', 'Femme'],
] as const;
const HINT = 'Lettres, espaces, tirets et apostrophes, 20 caractères maximum';
const ERR_MAP: Record<string, string> = {
  'Letters, spaces, hyphens and apostrophes only, 20 characters at most': `${HINT}.`,
  'Not a possible date of birth': 'Date de naissance impossible.',
};
const FALLBACK: Record<string, string> = {
  title: 'Choisissez une civilité.',
  firstName: 'Indiquez un prénom valide.',
  lastName: 'Indiquez un nom valide.',
  dateOfBirth: 'Indiquez une date de naissance valide.',
  gender: 'Choisissez le sexe.',
};

const errMsg = (k: string, e?: FieldError, v?: unknown) =>
  !e
    ? undefined
    : typeof v === 'string' && !v.trim()
      ? FALLBACK[k]
      : ((e.message && ERR_MAP[e.message]) ?? FALLBACK[k]);

const slot = (
  id: string | undefined,
  label: string,
  body: ReactNode,
  err?: string,
  hint?: string,
) => (
  <div className="grid gap-1.5">
    <Label htmlFor={id} className={err ? 'text-destructive' : undefined}>
      {label}
    </Label>
    {body}
    {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    {err && (
      <p role="alert" className="text-sm text-destructive">
        {err}
      </p>
    )}
  </div>
);

/** Shared five-field traveller form controlled by react-hook-form; validation messages are French. */
export function TravellerFields<
  TForm extends FieldValues,
  TContext = unknown,
  TOut extends FieldValues = TForm,
>({
  control,
  prefix = '',
  requireAll,
}: Readonly<{ control: Control<TForm, TContext, TOut>; prefix?: string; requireAll: boolean }>) {
  const id = useId();
  const opts = (k: string, req = requireAll) => ({
    control,
    name: (prefix ? `${prefix}.${k}` : k) as FieldPath<TForm>,
    rules: { required: req ? FALLBACK[k] : undefined },
  });
  const title = useController(opts('title'));
  const firstName = useController(opts('firstName', true));
  const lastName = useController(opts('lastName', true));
  const dob = useController(opts('dateOfBirth'));
  const gender = useController(opts('gender'));
  const [y = '', m = '', d = ''] = (
    typeof dob.field.value === 'string' ? dob.field.value : ''
  ).split('-');

  const setDob = (i: 0 | 1 | 2, val: string, pad = false) => {
    const next = [y, m, d];
    const clean = val.replace(/\D/g, '');
    next[i] = pad && clean.length === 1 && i > 0 ? `0${clean}` : clean;
    dob.field.onChange(next.every((p) => !p) ? undefined : next.join('-'));
  };

  const dobInput = (
    i: 0 | 1 | 2,
    val: string,
    placeholder: string,
    maxLength: number,
    aria: string,
    first = false,
  ) => ({
    id: first ? `${id}-dob` : undefined,
    ref: first ? dob.field.ref : undefined,
    inputMode: 'numeric' as const,
    maxLength,
    placeholder,
    'aria-label': aria,
    'aria-invalid': !!dob.fieldState.error,
    className: 'h-11 text-center',
    value: val,
    onChange: (e: ChangeEvent<HTMLInputElement>) => setDob(i, e.target.value),
    onBlur: (e: FocusEvent<HTMLInputElement>) => {
      setDob(i, e.target.value, true);
      dob.field.onBlur();
    },
  });

  const nameInput = (
    k: string,
    c: typeof firstName,
    placeholder: string,
    autoComplete: string,
  ) => ({
    ...c.field,
    id: `${id}-${k}`,
    'aria-invalid': !!c.fieldState.error,
    className: 'h-11',
    maxLength: 20,
    autoComplete,
    placeholder,
    value: (c.field.value as string | undefined) ?? '',
  });

  return (
    <div className="grid gap-4">
      {slot(
        `${id}-title`,
        'Civilité',
        <Select
          value={
            title.field.value === 'MS' ? 'MRS' : ((title.field.value as string | undefined) ?? null)
          }
          onValueChange={(v) => title.field.onChange(v ?? undefined)}
        >
          <SelectTrigger
            ref={title.field.ref}
            onBlur={title.field.onBlur}
            id={`${id}-title`}
            aria-invalid={!!title.fieldState.error}
            className="h-11 w-full"
          >
            <SelectValue>
              {(v: string | null) => TITLES.find(([c]) => c === v)?.[1] ?? 'Civilité'}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {TITLES.map(([v, l]) => (
              <SelectItem key={v} value={v}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>,
        errMsg('title', title.fieldState.error, title.field.value),
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {slot(
          `${id}-firstName`,
          'Prénom',
          <Input {...nameInput('firstName', firstName, 'ex. Marie', 'given-name')} />,
          errMsg('firstName', firstName.fieldState.error, firstName.field.value),
          HINT,
        )}
        {slot(
          `${id}-lastName`,
          'Nom',
          <Input {...nameInput('lastName', lastName, 'ex. Ndongo', 'family-name')} />,
          errMsg('lastName', lastName.fieldState.error, lastName.field.value),
          HINT,
        )}
      </div>
      {slot(
        `${id}-dob`,
        'Date de naissance',
        <div className="grid grid-cols-[1fr_auto_1fr_auto_1.5fr] items-center gap-2">
          <Input {...dobInput(2, d, 'jj', 2, 'Jour de naissance', true)} />
          <span aria-hidden className="text-muted-foreground">
            /
          </span>
          <Input {...dobInput(1, m, 'mm', 2, 'Mois de naissance')} />
          <span aria-hidden className="text-muted-foreground">
            /
          </span>
          <Input {...dobInput(0, y, 'aaaa', 4, 'Année de naissance')} />
        </div>,
        errMsg('dateOfBirth', dob.fieldState.error, dob.field.value),
        'Telle qu’écrite sur la pièce d’identité',
      )}
      {slot(
        undefined,
        'Sexe',
        <div role="group" aria-label="Sexe" className="flex gap-2">
          {GENDERS.map(([v, l], i) => (
            <Button
              key={v}
              ref={i === 0 ? gender.field.ref : undefined}
              onBlur={gender.field.onBlur}
              type="button"
              variant={gender.field.value === v ? 'default' : 'outline'}
              aria-pressed={gender.field.value === v}
              className="h-11 flex-1"
              onClick={() => gender.field.onChange(v)}
            >
              {l}
            </Button>
          ))}
        </div>,
        errMsg('gender', gender.fieldState.error, gender.field.value),
      )}
    </div>
  );
}
