import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { AttemptBadge } from '@/components/attempt-badge';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { useCopy } from '@/hooks/use-copy';
import { dateTime, money } from '@/lib/format';

type Attempt = AdminBookingDetail['attempts'][number];

export function AttemptRow({ attempt }: Readonly<{ attempt: Attempt }>) {
  const t = useTranslations();
  const locale = useLocale();
  const copy = useCopy();
  const traced = attempt.providerReference ?? attempt.reference;

  return (
    <div className="space-y-1 rounded-lg border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-base font-semibold">
          {money(attempt.amount, locale)} · {t(`method.${attempt.method}`)}
        </span>
        <AttemptBadge status={attempt.status} />
      </div>
      <p className="text-muted-foreground">
        {dateTime(attempt.createdAt, locale)} · {attempt.provider}
        {attempt.failureCode && ` · ${attempt.failureCode}`}
      </p>
      <div className="text-muted-foreground flex items-center gap-1 font-mono text-xs">
        <span className="break-all">{traced}</span>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('payments.copy')}
          onClick={() => copy(traced)}
        >
          <Icons.page />
        </Button>
      </div>
    </div>
  );
}
