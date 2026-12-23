'use client';

import { useTranslations } from 'next-intl';
import { DISPLAY_CURRENCIES } from '@sky-airlines/contracts';
import { useDisplayCurrency } from '@/hooks/use-display-currency';
import { cn } from '@/lib/utils';

const LABELS = { XAF: 'FCFA', EUR: 'EUR' } as const;

export function CurrencySwitch({ className }: Readonly<{ className?: string }>) {
  const t = useTranslations('header');
  const { currency, setCurrency } = useDisplayCurrency();

  return (
    <div
      role="group"
      aria-label={t('currency')}
      className={cn('flex gap-1 rounded-lg border p-1', className)}
    >
      {DISPLAY_CURRENCIES.map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={currency === code}
          onClick={() => setCurrency(code)}
          className={cn(
            'min-h-9 flex-1 rounded-md px-3 text-sm font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none',
            currency === code ? 'bg-primary text-primary-foreground' : 'hover:bg-accent/50',
          )}
        >
          {LABELS[code]}
        </button>
      ))}
    </div>
  );
}
