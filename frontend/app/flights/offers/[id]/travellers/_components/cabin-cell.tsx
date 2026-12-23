import type { CabinElement } from '@sky-airlines/contracts';
import { Coffee, Toilet, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const SEAT_BASE = 'flex size-11 items-center justify-center rounded-lg text-xs';
export const FREE_SEAT = 'border-2 border-primary bg-background font-semibold';
export const TAKEN_SEAT = 'border border-dashed bg-muted text-muted-foreground';
const FEATURE_ICONS = { lavatory: Toilet, galley: Coffee } as const;

export function CabinCell({ element }: Readonly<{ element: CabinElement }>) {
  if (element.type !== 'seat') {
    const Icon =
      element.type === 'lavatory' || element.type === 'galley' ? FEATURE_ICONS[element.type] : null;
    return (
      <span aria-hidden className={cn(SEAT_BASE, 'text-muted-foreground')}>
        {Icon && <Icon className="size-4" />}
      </span>
    );
  }

  const free = element.options.length > 0;
  return (
    <span
      role="img"
      aria-label={`Siège ${element.designator}, ${free ? 'libre' : 'occupé'}`}
      className={cn(SEAT_BASE, free ? FREE_SEAT : TAKEN_SEAT)}
    >
      {free ? element.designator : <X aria-hidden className="size-4" />}
    </span>
  );
}
