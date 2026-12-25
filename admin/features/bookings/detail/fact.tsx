import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type FactProps = Readonly<{ label: string; children: ReactNode; className?: string }>;

export function Fact({ label, children, className }: FactProps) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn('min-w-0 text-right font-medium break-all', className)}>{children}</span>
    </div>
  );
}
