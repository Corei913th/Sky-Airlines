import type { AdminReport } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { money } from '@/lib/format';
import { cn } from '@/lib/utils';

// What the company earns leads; what only passed through is smaller. Green earns, red goes back.
export function MoneyCards({ report }: Readonly<{ report: AdminReport }>) {
  const t = useTranslations('reports');
  const locale = useLocale();
  const refunded = Number(report.refunded.amount) > 0;

  return (
    <div className="grid gap-4 md:grid-cols-4">
      <Card className="bg-success/10 ring-success/40 md:col-span-2">
        <CardHeader>
          <CardTitle className="text-success">{t('fees')}</CardTitle>
        </CardHeader>
        <CardContent className="text-success text-5xl font-bold tracking-tight tabular-nums">
          {money(report.fees, locale)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-muted-foreground text-sm">{t('collected')}</CardTitle>
        </CardHeader>
        <CardContent className="text-2xl font-semibold tabular-nums">
          {money(report.collected, locale)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-muted-foreground text-sm">{t('refunded')}</CardTitle>
        </CardHeader>
        <CardContent
          className={cn('text-2xl font-semibold tabular-nums', refunded && 'text-destructive')}
        >
          {money(report.refunded, locale)}
        </CardContent>
      </Card>
    </div>
  );
}
