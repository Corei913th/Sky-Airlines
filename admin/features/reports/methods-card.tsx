import type { AdminReport } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { money } from '@/lib/format';
import { cn } from '@/lib/utils';

export function MethodsCard({ methods }: Readonly<{ methods: AdminReport['methods'] }>) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('reports.methods')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {methods.length === 0 && <p className="text-muted-foreground">{t('reports.nothing')}</p>}
        {methods.map(({ method, attempts, succeeded, collected }) => (
          <div key={method} className="flex justify-between gap-4">
            <span className="grid">
              <span className="font-medium">{t(`method.${method}`)}</span>
              <span
                className={cn(
                  'text-xs',
                  succeeded * 2 < attempts ? 'text-destructive' : 'text-success',
                )}
              >
                {t('reports.success', { succeeded, attempts })}
              </span>
            </span>
            <span className="font-semibold tabular-nums">{money(collected, locale)}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
