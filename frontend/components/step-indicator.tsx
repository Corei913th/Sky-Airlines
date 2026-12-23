import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = ['travellers', 'payment', 'ticket'] as const;

export type BookingStep = 0 | 1 | 2;

export function StepIndicator({ current }: Readonly<{ current: BookingStep }>) {
  const t = useTranslations('steps');
  return (
    <ol aria-label={t('label')} className="flex items-center gap-2 text-sm">
      {STEPS.map((label, index) => (
        <li
          key={label}
          aria-current={index === current ? 'step' : undefined}
          className={cn(
            'flex items-center gap-2',
            index === current ? 'font-semibold text-foreground' : 'text-muted-foreground',
          )}
        >
          <span
            aria-hidden
            className={cn(
              'flex size-6 items-center justify-center rounded-full border text-xs font-bold',
              index <= current && 'border-primary bg-primary text-primary-foreground',
            )}
          >
            {index < current ? <Check className="size-3.5" /> : index + 1}
          </span>
          {t(label)}
          {index < STEPS.length - 1 && (
            <span
              aria-hidden
              className={cn('h-px w-6 sm:w-10', index < current ? 'bg-primary' : 'bg-border')}
            />
          )}
        </li>
      ))}
    </ol>
  );
}
