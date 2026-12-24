import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import type { Tone } from '@/components/status-tone';
import { ToneBadge } from '@/components/tone-badge';
import { dateTime, money } from '@/lib/format';

type Attempt = AdminBookingDetail['attempts'][number];

const TONES: Partial<Record<string, Tone>> = {
  SUCCEEDED: 'success',
  FAILED: 'danger',
  CANCELLED: 'neutral',
};

export function AttemptRow({ attempt }: Readonly<{ attempt: Attempt }>) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <div className="space-y-1 rounded-lg border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">
          {t(`method.${attempt.method}`)} · {money(attempt.amount, locale)}
        </span>
        <ToneBadge tone={TONES[attempt.status] ?? 'warning'}>
          {t(`attempt.${attempt.status}`)}
        </ToneBadge>
      </div>
      <p className="text-muted-foreground break-all">
        {dateTime(attempt.createdAt, locale)} · {attempt.reference}
        {attempt.failureCode && ` · ${attempt.failureCode}`}
      </p>
    </div>
  );
}
