'use client';

import { useLocale, useTranslations } from 'next-intl';
import { ActionBadge } from '@/features/journal/action-badge';
import { useDetailText } from '@/features/journal/use-detail-text';
import { useJournal } from '@/hooks/queries/journal/use-journal';
import { dateTime } from '@/lib/format';

// A booking has a handful of actions at most.
const ALL = 50;

export function BookingActions({ bookingId }: Readonly<{ bookingId: string }>) {
  const t = useTranslations('journal');
  const locale = useLocale();
  const detail = useDetailText();
  const { data } = useJournal({ page: 1, perPage: ALL, bookingId });

  return (
    <div className="space-y-2 border-t pt-4">
      <h3 className="font-semibold">{t('ofTeam')}</h3>
      {data?.items.length === 0 && <p className="text-muted-foreground">{t('none')}</p>}
      {data?.items.map((entry) => (
        <p key={entry.id} className="space-x-2">
          <ActionBadge action={entry.action} />
          <span>{detail(entry)}</span>
          <span className="text-muted-foreground block">
            {entry.author} · {dateTime(entry.at, locale)}
          </span>
        </p>
      ))}
    </div>
  );
}
