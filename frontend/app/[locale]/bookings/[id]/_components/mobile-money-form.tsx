import { useTranslations } from 'next-intl';
import type { Ref } from 'react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { MobileMoneyOperator } from '@sky-airlines/contracts';

const OPERATORS = [
  {
    value: MobileMoneyOperator.MTN,
    label: 'MTN MoMo',
    logo: '/logos/mtn-momo.webp',
    tile: 'bg-yellow-400',
  },
  {
    value: MobileMoneyOperator.ORANGE,
    label: 'Orange Money',
    logo: '/logos/orange-money.webp',
    tile: 'bg-black',
  },
] as const;

type MobileMoneyFormProps = {
  operator: MobileMoneyOperator | null;
  onOperator: (operator: MobileMoneyOperator) => void;
  phone: string;
  onPhone: (phone: string) => void;
  operatorError: boolean;
  phoneError: string | null;
  operatorRef: Ref<HTMLInputElement>;
  phoneRef: Ref<HTMLInputElement>;
};

export function MobileMoneyForm(props: Readonly<MobileMoneyFormProps>) {
  const { operator, phone, phoneError } = props;
  const t = useTranslations('pay');
  return (
    <div className="space-y-4">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-base font-semibold">{t('operator')}</legend>
        <div className="grid grid-cols-2 gap-3">
          {OPERATORS.map(({ value, label, logo, tile }, index) => (
            <label
              key={value}
              className={cn(
                'flex min-h-14 cursor-pointer items-center gap-2 rounded-lg border bg-background p-3 text-base font-semibold shadow-sm transition-all duration-200 hover:bg-accent active:scale-[0.98] has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none',
                operator === value && 'border-primary bg-primary/10 ring-2 ring-primary/40',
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
              <span className={cn('size-10 shrink-0 overflow-hidden rounded-lg', tile)}>
                <Image
                  src={logo}
                  alt=""
                  width={40}
                  height={40}
                  className="size-full object-contain"
                />
              </span>
              {label}
            </label>
          ))}
        </div>
        {props.operatorError && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {t('chooseOperator')}
          </p>
        )}
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="momo-phone">{t('phone')}</Label>
        <div className="flex gap-2">
          <span className="flex h-12 items-center rounded-lg border bg-muted px-3 text-base font-medium">
            +237
          </span>
          <Input
            className="h-12"
            id="momo-phone"
            ref={props.phoneRef}
            type="tel"
            inputMode="numeric"
            maxLength={9}
            pattern="[0-9]*"
            autoComplete="tel-national"
            placeholder="6XXXXXXXX"
            value={phone}
            aria-invalid={phoneError !== null}
            aria-describedby="momo-phone-help"
            onChange={(event) => props.onPhone(event.target.value)}
          />
        </div>
        <p
          id="momo-phone-help"
          className={cn(
            'text-sm',
            phoneError ? 'font-semibold text-destructive' : 'text-muted-foreground',
          )}
        >
          {phoneError ?? t('phoneHelp')}
        </p>
      </div>
    </div>
  );
}
