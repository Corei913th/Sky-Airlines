import type { MetadataRoute } from 'next';
import { METADATA } from '@/constants/app';
import { ROUTES } from '@/constants/routes';

const PUBLIC_PAGES = [ROUTES.home, ROUTES.flights, ROUTES.login, ROUTES.signup];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((path) => ({
    url: `${METADATA.URL}${path}`,
    alternates: { languages: { en: `${METADATA.URL}/en${path === ROUTES.home ? '' : path}` } },
  }));
}
