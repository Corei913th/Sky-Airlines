'use client';

import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { NAV_ITEMS } from '@/config/nav-config';
import { useBooking } from '@/hooks/queries/bookings/use-booking';
import { ROUTES } from '@/config/routes';

export function useBreadcrumbs() {
  const t = useTranslations();
  const [, section, id = ''] = usePathname().split('/');
  const url = `/${section}`;
  // Shares the page's request: the trail names the booking by its reference, not by a long identifier.
  const { data } = useBooking(url === ROUTES.bookings ? id : '');
  const item = NAV_ITEMS.find((entry) => entry.url === url) ?? NAV_ITEMS[0];
  const crumbs = [{ title: t(`nav.${item.name}`), link: item.url as string }];
  if (id) {
    const title = data?.reference ?? id.slice(0, 8).toUpperCase();
    crumbs.push({ title, link: `/${section}/${id}` });
  }
  return crumbs;
}
