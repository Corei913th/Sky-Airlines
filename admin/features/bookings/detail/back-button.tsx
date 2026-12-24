'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/config/routes';

export function BackButton() {
  const t = useTranslations('bookings');
  const router = useRouter();

  // Going back keeps the list's search, filters and page; a page opened directly has no history.
  const back = () => (window.history.length > 1 ? router.back() : router.push(ROUTES.bookings));

  return (
    <Button variant="ghost" className="-ml-2" onClick={back}>
      <Icons.chevronLeft />
      {t('back')}
    </Button>
  );
}
