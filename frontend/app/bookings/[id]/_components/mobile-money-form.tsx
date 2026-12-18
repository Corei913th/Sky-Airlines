import type { Ref } from 'react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export type Operator = 'MTN' | 'ORANGE';

const OPERATORS = [
  { value: 'MTN', label: 'MTN MoMo', logo: '/logos/mtn-momo.webp' },
  { value: 'ORANGE', label: 'Orange Money', logo: '/logos/orange-money.webp' },
] as const;

type MobileMoneyFormProps = {
  operator: Operator | null;
  onOperator: (operator: Operator) => void;
  phone: string;
  onPhone: (phone: string) => void;
  operatorError: boolean;
  phoneError: string | null;
  operatorRef: Ref<HTMLInputElement>;
  phoneRef: Ref<HTMLInputElement>;
};

export function MobileMoneyForm(props: Readonly<MobileMoneyFormProps>) {
  const { operator, phone, phoneError } = props;
  return (
    <div className="space-y-4">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Votre opérateur</legend>
        <div className="grid grid-cols-2 gap-3">
          {OPERATORS.map(({ value, label, logo }, index) => (
            <label
              key={value}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm font-medium transition-colors duration-200 hover:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring',
                operator === value && 'border-primary bg-primary/5',
              )}
            >
              <input
                type="radio"
                name="operator"
                value={value}
                className="sr-only"
                ref={index === 0 ? props.operatorRef : undefined}
                checked={operator === value}
                onChange={() => props.onOperator(value)}
              />
              <Image
                src={logo}
                alt=""
                width={32}
                height={32}
                className="size-8 rounded object-contain"
              />
              {label}
            </label>
          ))}
        </div>
        {props.operatorError && (
          <p role="alert" className="text-sm text-destructive">
            Choisissez votre opérateur.
          </p>
        )}
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="momo-phone">Numéro de téléphone</Label>
        <div className="flex gap-2">
          <span className="flex h-11 items-center rounded-lg border bg-muted px-2.5 text-sm">
            +237
          </span>
          <Input
            className="h-11"
            id="momo-phone"
            ref={props.phoneRef}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="ex. 6 70 00 00 00"
            value={phone}
            aria-invalid={phoneError !== null}
            aria-describedby="momo-phone-help"
            onChange={(event) => props.onPhone(event.target.value)}
          />
        </div>
        <p
          id="momo-phone-help"
          className={cn('text-xs', phoneError ? 'text-destructive' : 'text-muted-foreground')}
        >
          {phoneError ??
            '9 chiffres, commençant par 65 à 69. Vous recevrez une demande de validation sur ce numéro.'}
        </p>
      </div>
    </div>
  );
}
