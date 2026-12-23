import { defineRouting } from 'next-intl/routing';

// French keeps the addresses it had (mailed links, payment return); English lives under /en.
export const routing = defineRouting({
  locales: ['fr', 'en'],
  defaultLocale: 'fr',
  localePrefix: 'as-needed',
});
