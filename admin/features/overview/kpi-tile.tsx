import { useTranslations } from 'next-intl';
import { Bar, BarChart } from 'recharts';
import { Icons } from '@/components/icons';
import { Card, CardAction, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { Delta } from './delta';

type KpiProps = Readonly<{
  icon: keyof typeof Icons;
  label: string;
  value: string;
  now: number;
  before: number;
  lessIsBetter?: boolean;
  spark?: number[];
}>;

export function KpiTile({ icon, label, value, now, before, lessIsBetter, spark }: KpiProps) {
  const t = useTranslations('overview');
  const Icon = Icons[icon];

  return (
    <Card className="justify-between">
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          <span className="bg-primary/10 text-primary flex size-7 items-center justify-center rounded-lg">
            <Icon className="size-4" />
          </span>
          {label}
        </CardDescription>
        <CardAction>
          <Delta now={now} before={before} lessIsBetter={lessIsBetter} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex items-end justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
          <span className="text-muted-foreground text-xs">{t('versus')}</span>
        </div>
        {spark && (
          <ChartContainer config={{ v: { label } }} className="aspect-auto h-10 w-24">
            <BarChart data={spark.map((v) => ({ v }))}>
              <Bar dataKey="v" fill="var(--chart-1)" radius={2} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
