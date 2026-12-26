import type { AdminUserDetail } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { PersonAvatar } from '@/components/layout/person-avatar';
import { StatCards } from '@/components/stat-cards';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { dateTime, money } from '@/lib/format';
import { ActiveButton } from './active-button';
import { CustomerHistory } from './customer-history';
import { UserRole } from '@sky-airlines/contracts';

export function CustomerSheet({ user }: Readonly<{ user: AdminUserDetail }>) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <>
      <Card>
        <CardContent className="flex flex-wrap items-center gap-4">
          <PersonAvatar name={user.name} detail={user.email} />
          <span className="text-muted-foreground text-sm">
            {user.phone ?? t('customer.noPhone')} · {t('users.since')}{' '}
            {dateTime(user.createdAt, locale)}
          </span>
          {user.deactivatedAt && <Badge variant="destructive">{t('customer.deactivated')}</Badge>}
          <div className="ml-auto">
            {user.role === UserRole.CLIENT && <ActiveButton user={user} />}
          </div>
        </CardContent>
      </Card>
      <StatCards
        stats={[
          { label: t('customer.trips'), value: user.trips, icon: 'circleCheck' },
          { label: t('customer.booked'), value: user.bookings, icon: 'page' },
          { label: t('customer.paid'), value: money(user.totalPaid, locale), icon: 'creditCard' },
        ]}
      />
      <CustomerHistory customerId={user.id} />
    </>
  );
}
