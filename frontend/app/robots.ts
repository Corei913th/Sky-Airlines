import type { MetadataRoute } from 'next';
import { METADATA } from '@/constants/app';

// Private pages are kept out with `noindex` on each page: a crawler must be able to read it.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${METADATA.URL}/sitemap.xml` };
}
