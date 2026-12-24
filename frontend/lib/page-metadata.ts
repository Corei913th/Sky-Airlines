import type { Metadata } from 'next';
import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import type messages from '@/messages/fr.json';

/**
 * The `generateMetadata` of a page: its translated title, and `noindex` when search engines must skip it.
 *
 * @param key Entry under `meta.titles` in the message files.
 * @param options `hidden` for private or short-lived pages.
 * @returns {Function} A `generateMetadata` function for the page.
 */
export function pageMetadata(
  key: keyof typeof messages.meta.titles,
  { hidden = false }: { hidden?: boolean } = {},
) {
  return async ({ params }: { params: Promise<object> }): Promise<Metadata> => {
    // Every page sits under `[locale]`.
    const { locale } = (await params) as { locale: Locale };
    const t = await getTranslations({ locale, namespace: 'meta.titles' });
    return { title: t(key), ...(hidden && { robots: { index: false } }) };
  };
}
