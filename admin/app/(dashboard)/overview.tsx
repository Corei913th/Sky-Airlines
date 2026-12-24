'use client';

import Link from 'next/link';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { Failed, Loading } from '@/components/states';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminApi } from '@/lib/admin-api';
import { money } from '@/lib/format';
import { DailyChart } from './daily-chart';

const PERIODS = ['7', '30'] as const;

export function Overview() {
  const t = useTranslations('overview');
  const locale = useLocale();
  const [days, setDays] = useQueryState('days', parseAsStringLiteral(PERIODS).withDefault('7'));
  const { data, isError, refetch } = useQuery({
    queryKey: ['overview', days],
    queryFn: () => adminApi.overview(days),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-2xl font-bold">{t('title')}</h1>
        <div className="flex gap-2">
          {PERIODS.map((period) => (
            <Button
              key={period}
              variant={period === days ? 'default' : 'outline'}
              aria-pressed={period === days}
              onClick={() => setDays(period)}
            >
              {t('days', { days: period })}
            </Button>
          ))}
        </div>
      </div>
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <Loading />}
      {data && (
        <>
          <Link
            href="/todo"
            className={`block rounded-xl border p-4 font-medium hover:bg-accent ${data.toHandle ? 'border-destructive text-destructive' : ''}`}
          >
            {data.toHandle ? t('todo', { count: data.toHandle }) : t('nothing')}
          </Link>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['confirmed', data.confirmed],
              ['collected', money(data.collected, locale)],
              ['fees', money(data.fees, locale)],
              ['failed', data.failed],
            ].map(([name, value]) => (
              <Card key={name}>
                <CardHeader>
                  <CardTitle className="text-sm text-muted-foreground">{t(String(name))}</CardTitle>
                </CardHeader>
                <CardContent className="font-heading text-2xl font-bold tabular-nums">
                  {value}
                </CardContent>
              </Card>
            ))}
          </div>
          <DailyChart daily={data.daily} currency={data.collected.currency} />
        </>
      )}
    </>
  );
}
