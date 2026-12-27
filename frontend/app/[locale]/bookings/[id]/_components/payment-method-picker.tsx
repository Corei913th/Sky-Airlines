import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { CreditCard, Smartphone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PaymentMethod, type Money } from '@sky-airlines/contracts';
import { MobileMoneyLimitHint } from './mobile-money-limit-hint';

const OPTIONS = [
  { value: PaymentMethod.MOBILE_MONEY, label: 'Mobile Money', icon: Smartphone },
  { value: PaymentMethod.CARD, label: null, icon: CreditCard },
] as const;

type PaymentMethodPickerProps = {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  content: Record<PaymentMethod, ReactNode>;
  mobileMoneyMax: Money | null;
};

export function PaymentMethodPicker({
  value,
  onChange,
  content,
  mobileMoneyMax,
}: Readonly<PaymentMethodPickerProps>) {
  const t = useTranslations('pay');
  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 text-lg font-semibold">{t('how')}</legend>
      {OPTIONS.map(({ value: option, label, icon: Icon }) => {
        const max = option === PaymentMethod.MOBILE_MONEY ? mobileMoneyMax : null;
        return (
          <div
            key={option}
            className={cn(
              'rounded-xl border bg-card shadow-sm transition-all duration-200 motion-reduce:transition-none',
              value === option && 'border-primary bg-primary/5 ring-2 ring-primary/40',
              value !== option && !max && 'hover:bg-accent',
              !max && 'active:scale-[0.98]',
            )}
          >
            <div className="flex items-center">
              <label
                className={cn(
                  'flex min-h-14 flex-1 items-center gap-3 p-4 text-base font-bold',
                  max ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                )}
              >
                <input
                  type="radio"
                  name="method"
                  value={option}
                  checked={value === option}
                  disabled={max !== null}
                  onChange={() => onChange(option)}
                  className="peer sr-only"
                />
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-checked:[&>span]:scale-100">
                  <span className="size-3 scale-0 rounded-full bg-primary transition-transform duration-200 motion-reduce:transition-none" />
                </span>
                <Icon aria-hidden className="size-6 text-primary" />
                {label ?? t('card')}
              </label>
              {max && <MobileMoneyLimitHint max={max} />}
            </div>
            {value === option && <div className="px-4 pb-4">{content[option]}</div>}
          </div>
        );
      })}
    </fieldset>
  );
}
