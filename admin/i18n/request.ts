import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import { Locale } from '@sky-airlines/contracts';

// The language is a preference, not an address: a private tool needs no translated URLs.
export default getRequestConfig(async () => {
  const locale = (await cookies()).get('locale')?.value === Locale.EN ? Locale.EN : Locale.FR;
  return { locale, messages: (await import(`../messages/${locale}.json`)).default };
});
