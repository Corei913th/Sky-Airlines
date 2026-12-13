import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

// Full width and the header's navy: header and search read as one section.
export function SearchBand({
  children,
  className,
}: Readonly<{ children: ReactNode; className?: string }>) {
  return (
    <div className={cn('bg-[#0b1b3a]', className)}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </div>
  );
}
