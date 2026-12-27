import Link from 'next/link';
import { ActivityKind, type AdminActivity } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { dateTime } from '@/lib/format';

const LOOK: Record<ActivityKind, { icon: keyof typeof Icons; tone: string }> = {
  [ActivityKind.CREATED]: { icon: 'add', tone: 'text-muted-foreground' },
  [ActivityKind.PAID]: { icon: 'creditCard', tone: 'text-primary' },
  [ActivityKind.CONFIRMED]: { icon: 'circleCheck', tone: 'text-success' },
  [ActivityKind.FAILED]: { icon: 'warning', tone: 'text-destructive' },
  [ActivityKind.CANCELLED]: { icon: 'circleX', tone: 'text-warning' },
};

export function ActivityTile({ activity }: Readonly<{ activity: AdminActivity[] }>) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{t('overview.activity')}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {activity.length === 0 && (
          <p className="text-muted-foreground text-sm">{t('overview.none')}</p>
        )}
        {activity.map(({ bookingId, kind, reference, customer, at }) => {
          const Icon = Icons[LOOK[kind].icon];
          return (
            <Link
              key={`${bookingId}-${kind}`}
              href={`/bookings/${bookingId}`}
              className="hover:bg-accent/50 -mx-2 flex items-center gap-3 rounded-lg px-2 py-1.5"
            >
              <Icon className={`size-4 shrink-0 ${LOOK[kind].tone}`} />
              <span className="grid min-w-0">
                <span className="truncate text-sm font-medium">
                  {t(`activity.${kind}`)} · {reference ?? bookingId.slice(0, 8).toUpperCase()}
                </span>
                <span className="text-muted-foreground truncate text-xs">{customer.email}</span>
              </span>
              <span className="text-muted-foreground ml-auto shrink-0 text-xs">
                {dateTime(at, locale)}
              </span>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
