import type { LucideIcon } from 'lucide-react';
import { formatDay, formatTime } from '@/app/[locale]/flights/_lib/offer-facts';

export function TimelinePoint({
  icon: Icon,
  label,
  at,
  airport,
  code,
}: Readonly<{ icon: LucideIcon; label: string; at: string; airport: string; code: string }>) {
  return (
    <div className="relative text-sm">
      <span className="absolute top-1.5 -left-[1.4rem] size-2.5 rounded-full border-2 border-primary bg-card" />
      <p className="flex flex-wrap items-center gap-x-2">
        <Icon aria-label={label} className="size-4 text-primary" />
        <strong>{formatTime(at)}</strong>
        <span>
          {airport} ({code})
        </span>
        <span className="text-xs text-muted-foreground">{formatDay(at)}</span>
      </p>
    </div>
  );
}
