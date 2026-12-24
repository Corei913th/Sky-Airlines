import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type DeltaProps = Readonly<{ now: number; before: number; lessIsBetter?: boolean }>;

/** The change against the period before; nothing when there was nothing to compare with. */
export function Delta({ now, before, lessIsBetter = false }: DeltaProps) {
  if (before === 0) return null;
  const change = Math.round(((now - before) / before) * 1000) / 10;
  const up = change >= 0;

  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1 tabular-nums',
        up === lessIsBetter && change !== 0 && 'text-destructive',
      )}
    >
      {up ? <Icons.trendingUp /> : <Icons.trendingDown />}
      {up ? '+' : ''}
      {change}%
    </Badge>
  );
}
