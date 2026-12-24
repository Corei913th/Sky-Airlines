import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { dateTime, money } from '@/lib/format';

type Attempt = AdminBookingDetail['attempts'][number];

export function AttemptRow({ attempt }: Readonly<{ attempt: Attempt }>) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <div className="space-y-1 rounded-lg border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">
          {t(`method.${attempt.method}`)} · {money(attempt.amount, locale)}
        </span>
        <Badge variant={attempt.status === 'FAILED' ? 'destructive' : 'outline'}>
          {t(`attempt.${attempt.status}`)}
        </Badge>
      </div>
      <p className="text-muted-foreground break-all">
        {dateTime(attempt.createdAt, locale)} · {attempt.reference}
        {attempt.failureCode && ` · ${attempt.failureCode}`}
      </p>
    </div>
  );
}
