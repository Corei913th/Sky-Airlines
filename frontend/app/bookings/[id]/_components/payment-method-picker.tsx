import type { ReactNode } from 'react';
import { CreditCard, Smartphone } from 'lucide-react';
import { cn } from '@/lib/utils';

export type PaymentMethod = 'MOBILE_MONEY' | 'CARD';

const OPTIONS = [
  { value: 'MOBILE_MONEY', label: 'Mobile Money', icon: Smartphone },
  { value: 'CARD', label: 'Carte bancaire', icon: CreditCard },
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
  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 text-xl font-bold">Comment souhaitez-vous payer ?</legend>
      {OPTIONS.map(({ value: option, label, icon: Icon }) => (
        <div
          key={option}
          className={cn(
            'rounded-xl border bg-card p-4 transition-colors duration-200',
            value === option ? 'border-primary ring-2 ring-primary/30' : 'hover:bg-accent',
          )}
        >
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <input
              type="radio"
              name="method"
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="peer sr-only"
            />
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-checked:[&>span]:scale-100">
              <span className="size-2.5 scale-0 rounded-full bg-primary transition-transform duration-200 motion-reduce:transition-none" />
            </span>
            <Icon aria-hidden className="size-5 text-primary" />
            {label}
          </label>
          {value === option && <div className="mt-3">{content[option]}</div>}
        </div>
      ))}
    </fieldset>
  );
}
