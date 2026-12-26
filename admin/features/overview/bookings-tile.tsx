import type { AdminOverview } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { Bar, BarChart, XAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { shortDay } from '@/lib/format';

/** Bookings made each day, beside those confirmed that day. */
export function BookingsTile({ daily }: Readonly<{ daily: AdminOverview['daily'] }>) {
  const t = useTranslations('overview');
  const config = {
    created: { label: t('created'), color: 'var(--chart-2)' },
    confirmed: { label: t('confirmed'), color: 'var(--success)' },
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{t('curve')}</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <BarChart data={daily}>
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              minTickGap={24}
              tickFormatter={shortDay}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="created" fill="var(--color-created)" radius={3} />
            <Bar dataKey="confirmed" fill="var(--color-confirmed)" radius={3} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
