import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { TONE_CLASS, type Tone } from './status-tone';

export function ToneBadge({ tone, children }: Readonly<{ tone: Tone; children: ReactNode }>) {
  return (
    <Badge variant="outline" className={cn('h-6 font-semibold', TONE_CLASS[tone])}>
      <span className="size-1.5 rounded-full bg-current" />
      {children}
    </Badge>
  );
}
