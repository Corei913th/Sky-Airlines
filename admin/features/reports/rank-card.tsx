import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type RankCardProps = Readonly<{ title: string; rows: Array<{ label: string; count: number }> }>;

export function RankCard({ title, rows }: RankCardProps) {
  const t = useTranslations('reports');

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.length === 0 && <p className="text-muted-foreground text-sm">{t('nothing')}</p>}
        {rows.map(({ label, count }) => (
          <div key={label} className="space-y-1.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="truncate">{label}</span>
              <span className="text-muted-foreground tabular-nums">{count}</span>
            </div>
            <div className="bg-muted h-1.5 overflow-hidden rounded-full">
              <div
                className="bg-chart-2 h-full rounded-full transition-all"
                style={{ width: `${(count / rows[0].count) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
