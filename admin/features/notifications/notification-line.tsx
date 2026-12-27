import { type AdminNotification, NotificationType } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { type Icon, Icons } from '@/components/icons';
import { dateTime, money } from '@/lib/format';
import { cn } from '@/lib/utils';

// Green is money in, red is money out or a person needed.
const LOOKS: Record<NotificationType, { icon: Icon; color: string }> = {
  [NotificationType.PAID]: { icon: Icons.circleCheck, color: 'text-success' },
  [NotificationType.CANCELLED]: { icon: Icons.xCircle, color: 'text-warning' },
  [NotificationType.REFUNDED]: { icon: Icons.billing, color: 'text-destructive' },
  [NotificationType.CASE]: { icon: Icons.warning, color: 'text-destructive' },
};

export function NotificationLine({ item }: Readonly<{ item: AdminNotification }>) {
  const t = useTranslations();
  const locale = useLocale();
  const { icon: Mark, color } = LOOKS[item.type];
  const reference = item.reference ?? item.bookingId.slice(0, 8).toUpperCase();

  return (
    <>
      <Mark className={cn('size-5 shrink-0', color)} />
      <span className="grid min-w-0 flex-1">
        <span className="truncate font-medium">
          {item.case ? t(`cases.${item.case}`) : t(`notifications.types.${item.type}`)}
        </span>
        <span className="text-muted-foreground truncate text-xs">
          {reference} · {item.email} · {dateTime(item.at, locale)}
        </span>
      </span>
      {item.amount && (
        <span className={cn('shrink-0 font-semibold tabular-nums', color)}>
          {money(item.amount, locale)}
        </span>
      )}
    </>
  );
}
