'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import type { AdminOverview } from '@sky-airlines/contracts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { money } from '@/lib/format';

type DailyChartProps = Readonly<{ daily: AdminOverview['daily']; currency: string }>;

export function DailyChart({ daily, currency }: DailyChartProps) {
  const t = useTranslations('overview');
  const locale = useLocale();
  const data = daily.map(({ day, amount }) => ({ day, amount: Number(amount) }));
  const config = { amount: { label: t('collected'), color: 'var(--primary)' } };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('daily')}</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-64 w-full">
          <BarChart data={data} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tickFormatter={(day: string) => day.slice(8) + '/' + day.slice(5, 7)}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => money({ amount: String(value), currency }, locale)}
                />
              }
            />
            <Bar dataKey="amount" fill="var(--color-amount)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
