'use client';

import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { NAV_ITEMS } from '@/config/nav-config';

export function useBreadcrumbs() {
  const t = useTranslations();
  const [, section, id] = usePathname().split('/');
  const item = NAV_ITEMS.find(({ url }) => url === `/${section}`) ?? NAV_ITEMS[0];
  const crumbs = [{ title: t(`nav.${item.name}`), link: item.url as string }];
  if (id) crumbs.push({ title: t('bookings.detail'), link: `/${section}/${id}` });
  return crumbs;
}
