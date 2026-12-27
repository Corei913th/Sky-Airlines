'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import PageContainer from '@/components/layout/page-container';
import { Failed, Loading } from '@/components/states';
import { Card, CardContent } from '@/components/ui/card';
import { ROUTES } from '@/config/routes';
import { useMarkSeen } from '@/hooks/queries/notifications/use-mark-seen';
import { useNotifications } from '@/hooks/queries/notifications/use-notifications';
import { ChoicesCard } from './choices-card';
import { NotificationLine } from './notification-line';

export function NotificationsScreen() {
  const t = useTranslations('notifications');
  const { data, isError, refetch } = useNotifications();
  const { mutate: markSeen } = useMarkSeen();
  const unread = data?.unread ?? 0;

  // Being here is reading them.
  useEffect(() => {
    if (unread > 0) markSeen();
  }, [unread, markSeen]);

  return (
    <PageContainer pageTitle={t('title')} pageDescription={t('description')}>
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_24rem]">
        <Card>
          <CardContent className="divide-y">
            {isError && <Failed onRetry={refetch} />}
            {!data && !isError && <Loading />}
            {data?.items.length === 0 && <p className="text-muted-foreground">{t('nothing')}</p>}
            {data?.items.map((item) => (
              <Link
                key={`${item.type}-${item.case}-${item.bookingId}-${item.at}`}
                href={`${ROUTES.bookings}/${item.bookingId}`}
                className="hover:bg-muted/50 -mx-2 flex items-center gap-3 rounded-md px-2 py-3 text-sm transition-colors"
              >
                <NotificationLine item={item} />
              </Link>
            ))}
          </CardContent>
        </Card>
        <ChoicesCard />
      </div>
    </PageContainer>
  );
}
