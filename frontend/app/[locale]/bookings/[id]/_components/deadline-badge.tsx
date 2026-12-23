import type { ReactNode } from 'react';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export function DeadlineBadge({
  children,
  className,
}: Readonly<{ children: ReactNode; className?: string }>) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 text-sm font-semibold text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200',
        className,
      )}
    >
      <Clock aria-hidden className="size-4 shrink-0" />
      {children}
    </span>
  );
}
