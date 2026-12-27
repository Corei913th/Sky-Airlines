'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ROUTES } from '@/config/routes';
import { NotificationLine } from '@/features/notifications/notification-line';
import { useNotifications } from '@/hooks/queries/notifications/use-notifications';

const SHOWN = 5;

/** The latest notifications, one click away from every screen. */
export function AlertsMenu() {
  const t = useTranslations();
  const { data } = useNotifications();
  const unread = data?.unread ?? 0;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger render={<Button variant="ghost" className="relative size-8 p-0" />}>
        <Icons.notification className="size-4" />
        <span className="sr-only">{t('alerts.title', { count: unread })}</span>
        {unread > 0 && (
          <span className="bg-destructive text-destructive-foreground absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold">
            {unread}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t('alerts.title', { count: unread })}</DropdownMenuLabel>
          {data?.items.slice(0, SHOWN).map((item) => (
            <DropdownMenuItem
              key={`${item.type}-${item.case}-${item.bookingId}-${item.at}`}
              render={<Link href={`${ROUTES.bookings}/${item.bookingId}`} />}
            >
              <NotificationLine item={item} />
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href={ROUTES.notifications} />}>
          {t('alerts.all')}
          <Icons.arrowRight />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
