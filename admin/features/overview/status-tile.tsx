import type { AdminOverview } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { Pie, PieChart } from 'recharts';
import { STATUS_TONE } from '@/components/status-badge';
import type { Tone } from '@/components/status-tone';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

const COLORS: Record<Tone, string> = {
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger: 'var(--destructive)',
  neutral: 'var(--muted-foreground)',
};

export function StatusTile({ statuses }: Readonly<{ statuses: AdminOverview['statuses'] }>) {
  const t = useTranslations();
  const total = statuses.reduce((sum, { count }) => sum + count, 0);
  const data = statuses.map(({ status, count }) => ({
    status,
    name: t(`status.${status}`),
    count,
    fill: COLORS[STATUS_TONE[status]],
  }));

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{t('overview.statuses')}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="relative mx-auto aspect-square w-full max-w-36">
          <ChartContainer config={{ count: { label: t('nav.bookings') } }} className="size-full">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
              <Pie
                data={data}
                dataKey="count"
                nameKey="name"
                innerRadius="68%"
                outerRadius="100%"
                paddingAngle={3}
                cornerRadius={6}
                stroke="none"
              />
            </PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-semibold tabular-nums">{total}</span>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-2 text-xs">
          {data.map(({ status, name, count, fill }) => (
            <li key={status} className="flex items-center gap-1.5">
              <span className="size-2 shrink-0 rounded-full" style={{ background: fill }} />
              <span className="truncate">{name}</span>
              <span className="text-muted-foreground ml-auto tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
