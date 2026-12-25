import type { AdminOverview } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { Card, CardContent } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { money } from '@/lib/format';
import { Delta } from './delta';

export const PERIODS = ['7', '30'] as const;
export type Period = (typeof PERIODS)[number];

type RevenueProps = Readonly<{
  overview: AdminOverview;
  days: Period;
  onDays: (days: Period) => void;
}>;

export function RevenueTile({ overview, days, onDays }: RevenueProps) {
  const t = useTranslations('overview');
  const locale = useLocale();
  const { collected, previous } = overview;
  const data = overview.daily.map(({ day, amount }) => ({ day, amount: Number(amount) }));
  const config = { amount: { label: t('collected'), color: 'var(--chart-1)' } };

  return (
    <Card className="from-chart-1/15 via-chart-1/5 to-card h-full bg-gradient-to-br">
      <CardContent className="flex flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-sm">{t('collected')}</span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-4xl font-semibold tracking-tight tabular-nums md:text-5xl">
                {money(collected, locale)}
              </span>
              <Delta now={Number(collected.amount)} before={Number(previous.collected.amount)} />
            </div>
          </div>
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={0}
            value={[days]}
            onValueChange={(next) => next[0] && onDays(next[0] as Period)}
          >
            {PERIODS.map((period) => (
              <ToggleGroupItem key={period} value={period}>
                {t('days', { days: period })}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <ChartContainer config={config} className="aspect-auto h-56 w-full lg:h-62">
          <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
            <defs>
              <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-amount)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="var(--color-amount)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={24}
              tickFormatter={(day: string) => `${day.slice(8)}/${day.slice(5, 7)}`}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
            <Area
              dataKey="amount"
              type="monotone"
              stroke="var(--color-amount)"
              strokeWidth={2}
              fill="url(#revenue)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
