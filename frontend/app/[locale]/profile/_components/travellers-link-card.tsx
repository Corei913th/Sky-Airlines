'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { usePassengers } from '@/hooks/queries/passengers/use-passengers';
import { ROUTES } from '@/constants/routes';
import { ACCOUNT_CARD } from './account-card';

export function TravellersLinkCard() {
  const { data, isLoading } = usePassengers();
  const t = useTranslations('profile');

  return (
    <Card className={ACCOUNT_CARD}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{t('travellersTitle')}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {isLoading ? (
          <Skeleton className="h-5 w-48" />
        ) : (
          <p className="flex items-center gap-2 text-base text-foreground">
            <Users aria-hidden="true" className="size-4" />
            {data ? t('count', { count: data.length }) : t('yourTravellers')}
          </p>
        )}
        <Button
          variant="outline"
          className="h-12 w-full sm:w-auto"
          nativeButton={false}
          render={<Link href={ROUTES.profileTravellers} />}
        >
          {t('manage')}
        </Button>
      </CardContent>
    </Card>
  );
}
