import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { CreditCard, Smartphone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PaymentMethod } from '@sky-airlines/contracts';

const OPTIONS = [
  { value: PaymentMethod.MOBILE_MONEY, label: 'Mobile Money', icon: Smartphone },
  { value: PaymentMethod.CARD, label: null, icon: CreditCard },
] as const;

type PaymentMethodPickerProps = {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  content: Record<PaymentMethod, ReactNode>;
};

export function PaymentMethodPicker({
  value,
  onChange,
  content,
}: Readonly<PaymentMethodPickerProps>) {
  const t = useTranslations('pay');
  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 text-lg font-semibold">{t('how')}</legend>
      {OPTIONS.map(({ value: option, label, icon: Icon }) => (
        <div
          key={option}
          className={cn(
            'rounded-xl border bg-card shadow-sm transition-all duration-200 active:scale-[0.98] motion-reduce:transition-none',
            value === option
              ? 'border-primary bg-primary/5 ring-2 ring-primary/40'
              : 'hover:bg-accent',
          )}
        >
          <label className="flex min-h-14 cursor-pointer items-center gap-3 p-4 text-base font-bold">
            <input
              type="radio"
              name="method"
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="peer sr-only"
            />
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-checked:[&>span]:scale-100">
              <span className="size-3 scale-0 rounded-full bg-primary transition-transform duration-200 motion-reduce:transition-none" />
            </span>
            <Icon aria-hidden className="size-6 text-primary" />
            {label ?? t('card')}
          </label>
          {value === option && <div className="px-4 pb-4">{content[option]}</div>}
        </div>
      ))}
    </fieldset>
  );
}
