import type { ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export function FormAlert({
  children,
  className,
}: Readonly<{ children: ReactNode; className?: string }>) {
  return (
    <p
      role="alert"
      className={cn(
        'flex animate-in items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 shadow-md fade-in slide-in-from-top-1',
        className,
      )}
    >
      <TriangleAlert aria-hidden="true" className="h-5 w-5 shrink-0" />
      {children}
    </p>
  );
}
