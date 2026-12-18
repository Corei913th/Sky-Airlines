import { cn } from '@/lib/utils';

const STEPS = ['Voyageurs', 'Paiement', 'Billet'] as const;

export function StepIndicator() {
  return (
    <ol aria-label="Étapes de la réservation" className="flex items-center gap-2 text-sm">
      {STEPS.map((label, index) => (
        <li
          key={label}
          aria-current={index === 0 ? 'step' : undefined}
          className={cn(
            'flex items-center gap-2',
            index === 0 ? 'font-semibold text-foreground' : 'text-muted-foreground',
          )}
        >
          <span
            aria-hidden
            className={cn(
              'flex size-6 items-center justify-center rounded-full border text-xs font-bold',
              index === 0 && 'border-primary bg-primary text-primary-foreground',
            )}
          >
            {index + 1}
          </span>
          {label}
          {index < STEPS.length - 1 && <span aria-hidden className="h-px w-6 bg-border sm:w-10" />}
        </li>
      ))}
    </ol>
  );
}
