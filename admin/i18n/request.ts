import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';

// The language is a preference, not an address: a private tool needs no translated URLs.
export default getRequestConfig(async () => {
  const locale = (await cookies()).get('locale')?.value === 'en' ? 'en' : 'fr';
  return { locale, messages: (await import(`../messages/${locale}.json`)).default };
});
