import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

type PassengerRowProps = Readonly<{
  id: string;
  index: number;
  title: string;
  subtitle: string;
  complete: boolean;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}>;

export function PassengerRow(props: PassengerRowProps) {
  const { id, index, title, subtitle, complete, open, onToggle, children } = props;
  const t = useTranslations('travellers');
  const common = useTranslations('common');

  return (
    <li className={cn('rounded-xl border transition-colors', open && 'border-primary/40')}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="flex min-h-14 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:bg-muted sm:px-4"
      >
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary"
        >
          {index + 1}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{title}</span>
          <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>
        </span>
        <span
          className={cn(
            'flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
            complete
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
              : 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
          )}
        >
          {complete && <Check aria-hidden className="size-3" />}
          {t(complete ? 'done' : 'todo')}
        </span>
        {complete && !open && (
          <span className="hidden text-sm text-primary sm:inline">{common('edit')}</span>
        )}
        <ChevronDown
          aria-hidden
          className={cn(
            'size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none',
            open && 'rotate-180',
          )}
        />
      </button>
      <div
        id={id}
        hidden={!open}
        className="animate-in border-t p-3 duration-200 fade-in motion-reduce:animate-none sm:p-4"
      >
        {children}
      </div>
    </li>
  );
}
