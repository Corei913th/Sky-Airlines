import { Icons } from '@/components/icons';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export interface Stat {
  label: string;
  /** `undefined` while the figure loads. */
  value: string | number | undefined;
  icon: keyof typeof Icons;
}

/** The figures above a list, since the start: the filters below do not change them. */
export function StatCards({ stats }: Readonly<{ stats: Stat[] }>) {
  return (
    <ul className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map(({ label, value, icon }) => {
        const Icon = Icons[icon];
        return (
          <li key={label}>
            <Card className="h-full flex-row items-center gap-3 p-4">
              <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                <Icon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-muted-foreground truncate text-xs">{label}</p>
                {value === undefined ? (
                  <Skeleton className="mt-1 h-6 w-16" />
                ) : (
                  <p className="text-xl font-semibold tabular-nums">{value}</p>
                )}
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
