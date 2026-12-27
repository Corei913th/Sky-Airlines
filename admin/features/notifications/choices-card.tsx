'use client';

import { type NotificationChoices, OPTIONAL_NOTIFICATIONS } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useChoices } from '@/hooks/queries/notifications/use-choices';

// This list says what is off: its box reads the other way round.
const OFF_LIST: keyof NotificationChoices = 'hidden';

const toggled = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((other) => other !== value) : [...list, value];

export function ChoicesCard() {
  const t = useTranslations('notifications');
  const { choices, save } = useChoices();
  if (!choices) return null;

  const box = (key: keyof NotificationChoices, type: (typeof OPTIONAL_NOTIFICATIONS)[number]) => (
    <input
      type="checkbox"
      aria-label={`${t(`types.${type}`)} : ${t(key)}`}
      className="accent-primary size-4 justify-self-center"
      checked={choices[key].includes(type) !== (key === OFF_LIST)}
      disabled={save.isPending}
      onChange={() => save.mutate({ ...choices, [key]: toggled(choices[key], type) })}
    />
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('choices')}</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-[1fr_5rem_5rem] items-center gap-y-3 text-sm">
        <span />
        <span className="text-muted-foreground text-center text-xs">{t('hidden')}</span>
        <span className="text-muted-foreground text-center text-xs">{t('emailed')}</span>
        {OPTIONAL_NOTIFICATIONS.map((type) => (
          <div key={type} className="contents">
            <span>{t(`types.${type}`)}</span>
            {box('hidden', type)}
            {box('emailed', type)}
          </div>
        ))}
        <p className="text-muted-foreground col-span-3 border-t pt-3 text-xs">{t('cases')}</p>
      </CardContent>
    </Card>
  );
}
