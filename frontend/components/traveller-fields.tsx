'use client';

import { Fragment, useId, type ReactNode } from 'react';
import { useController } from 'react-hook-form';
import type {
  Control,
  FieldError,
  FieldPath,
  FieldValues,
  UseControllerReturn,
} from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as S from '@/components/ui/select';

const TITLES: Record<string, string> = {
  MR: 'Monsieur',
  MRS: 'Madame',
  MISS: 'Mademoiselle',
  DR: 'Docteur',
};
const GENDERS = [
  ['MALE', 'Homme'],
  ['FEMALE', 'Femme'],
] as const;
const HINT = 'Lettres, espaces, tirets et apostrophes, 20 caractères maximum';
const NAMES = [
  ['firstName', 'Prénom', 'ex. Marie'],
  ['lastName', 'Nom', 'ex. Ndongo'],
] as const;
const DOB = [
  [2, 'jj', 2, 'Jour'],
  [1, 'mm', 2, 'Mois'],
  [0, 'aaaa', 4, 'Année'],
] as const;
const ERR: Record<string, string> = {
  'Letters, spaces, hyphens and apostrophes only, 20 characters at most': `${HINT}.`,
  'Not a possible date of birth': 'Date de naissance impossible.',
  title: 'Choisissez une civilité.',
  firstName: 'Indiquez un prénom valide.',
  lastName: 'Indiquez un nom valide.',
  dateOfBirth: 'Indiquez une date de naissance valide.',
  gender: 'Choisissez le sexe.',
};

type Ctrl<T extends FieldValues> = UseControllerReturn<T>;
const errMsg = (k: string, e?: FieldError, v?: unknown) =>
  !e ? undefined : typeof v === 'string' && !v.trim() ? ERR[k] : (ERR[e.message ?? ''] ?? ERR[k]);

function F({
  id,
  label,
  err,
  hint,
  children,
}: Readonly<{ id?: string; label: string; err?: string; hint?: string; children: ReactNode }>) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className={err ? 'text-destructive' : undefined}>
        {label}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {err && (
        <p role="alert" className="text-sm text-destructive">
          {err}
        </p>
      )}
    </div>
  );
}

function TitleSelect<T extends FieldValues>({ id, c }: Readonly<{ id: string; c: Ctrl<T> }>) {
  const val = c.field.value === 'MS' ? 'MRS' : ((c.field.value as string | undefined) ?? null);
  return (
    <F id={id} label="Civilité" err={errMsg('title', c.fieldState.error, c.field.value)}>
      <S.Select value={val} onValueChange={(v) => c.field.onChange(v ?? undefined)}>
        <S.SelectTrigger
          ref={c.field.ref}
          onBlur={c.field.onBlur}
          id={id}
          aria-invalid={!!c.fieldState.error}
          className="h-11 w-full"
        >
          <S.SelectValue>{(v: string | null) => (v && TITLES[v]) || 'Civilité'}</S.SelectValue>
        </S.SelectTrigger>
        <S.SelectContent>
          {Object.entries(TITLES).map(([v, l]) => (
            <S.SelectItem key={v} value={v}>
              {l}
            </S.SelectItem>
          ))}
        </S.SelectContent>
      </S.Select>
    </F>
  );
}

const nextDob = (p: string[], i: 0 | 1 | 2, raw: string, pad: boolean) => {
  const n = [p[0] ?? '', p[1] ?? '', p[2] ?? ''];
  const v = raw.replace(/\D/g, '');
  n[i] = pad && v.length === 1 && i > 0 ? `0${v}` : v;
  return n.every((x) => !x) ? undefined : n.join('-');
};

function DobGroup<T extends FieldValues>({ id, c }: Readonly<{ id: string; c: Ctrl<T> }>) {
  const p = (typeof c.field.value === 'string' ? c.field.value : '').split('-');
  return (
    <F
      id={id}
      label="Date de naissance"
      hint="Telle qu’écrite sur la pièce d’identité"
      err={errMsg('dateOfBirth', c.fieldState.error, c.field.value)}
    >
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1.5fr] items-center gap-2 text-muted-foreground">
        {DOB.map(([i, ph, max, a], n) => (
          <Fragment key={ph}>
            {n > 0 && <span aria-hidden>/</span>}
            <Input
              id={n ? undefined : id}
              ref={n ? undefined : c.field.ref}
              inputMode="numeric"
              maxLength={max}
              placeholder={ph}
              aria-label={`${a} de naissance`}
              aria-invalid={!!c.fieldState.error}
              className="h-11 text-center text-foreground"
              value={p[i] ?? ''}
              onChange={(e) => c.field.onChange(nextDob(p, i, e.target.value, false))}
              onBlur={(e) => {
                c.field.onChange(nextDob(p, i, e.target.value, true));
                c.field.onBlur();
              }}
            />
          </Fragment>
        ))}
      </div>
    </F>
  );
}

function NameFields<T extends FieldValues>({
  id,
  ctrls,
}: Readonly<{ id: string; ctrls: Record<'firstName' | 'lastName', Ctrl<T>> }>) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {NAMES.map(([k, l, ph]) => (
        <F
          key={k}
          id={`${id}-${k}`}
          label={l}
          hint={HINT}
          err={errMsg(k, ctrls[k].fieldState.error, ctrls[k].field.value)}
        >
          <Input
            id={`${id}-${k}`}
            aria-invalid={!!ctrls[k].fieldState.error}
            className="h-11"
            maxLength={20}
            autoComplete={k === 'firstName' ? 'given-name' : 'family-name'}
            placeholder={ph}
            {...ctrls[k].field}
            value={(ctrls[k].field.value as string | undefined) ?? ''}
          />
        </F>
      ))}
    </div>
  );
}

function GenderGroup<T extends FieldValues>({ c }: Readonly<{ c: Ctrl<T> }>) {
  return (
    <F label="Sexe" err={errMsg('gender', c.fieldState.error, c.field.value)}>
      <div role="group" aria-label="Sexe" className="flex gap-2">
        {GENDERS.map(([v, l], i) => (
          <Button
            key={v}
            ref={i ? undefined : c.field.ref}
            onBlur={c.field.onBlur}
            type="button"
            variant={c.field.value === v ? 'default' : 'outline'}
            aria-pressed={c.field.value === v}
            className="h-11 flex-1"
            onClick={() => c.field.onChange(v)}
          >
            {l}
          </Button>
        ))}
      </div>
    </F>
  );
}

/** Shared five-field traveller form controlled by react-hook-form; validation messages are French. */
export function TravellerFields<TF extends FieldValues, TC = unknown, TO extends FieldValues = TF>({
  control,
  prefix = '',
  requireAll,
}: Readonly<{ control: Control<TF, TC, TO>; prefix?: string; requireAll: boolean }>) {
  const id = useId();
  const opt = (k: string, req = requireAll) => ({
    control,
    name: (prefix ? `${prefix}.${k}` : k) as FieldPath<TF>,
    rules: { required: req ? ERR[k] : undefined },
  });
  const title = useController(opt('title'));
  const names = {
    firstName: useController(opt('firstName', true)),
    lastName: useController(opt('lastName', true)),
  };
  const dob = useController(opt('dateOfBirth'));
  const gender = useController(opt('gender'));
  return (
    <div className="grid gap-4">
      <TitleSelect id={`${id}-t`} c={title} />
      <NameFields id={id} ctrls={names} />
      <DobGroup id={`${id}-d`} c={dob} />
      <GenderGroup c={gender} />
    </div>
  );
}
