import type { AdminOverview } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function RoutesTile({ routes }: Readonly<{ routes: AdminOverview['routes'] }>) {
  const t = useTranslations('overview');

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{t('routes')}</CardTitle>
      </CardHeader>
      <CardContent>
        {routes.length === 0 && <p className="text-muted-foreground text-sm">{t('none')}</p>}
        <ul className="flex flex-col gap-3">
          {routes.map(({ route, airports, count }) => (
            <li key={route} className="flex flex-col gap-1.5">
              <div className="flex justify-between gap-2 text-sm">
                <span className="grid min-w-0">
                  <span>{route}</span>
                  <span className="text-muted-foreground truncate text-xs" title={airports}>
                    {airports}
                  </span>
                </span>
                <span className="text-muted-foreground tabular-nums">{count}</span>
              </div>
              <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                <div
                  className="bg-chart-2 h-full rounded-full"
                  style={{ width: `${(count / routes[0].count) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
