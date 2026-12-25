import { Locale } from '@sky-airlines/contracts';

/** The language of the page, which the layout writes on `<html>`; French on the server. */
export const pageLocale = (): Locale =>
  typeof document !== 'undefined' && document.documentElement.lang === Locale.EN
    ? Locale.EN
    : Locale.FR;

// How numbers and dates are written in each language.
export const INTL_LOCALES = { fr: 'fr-FR', en: 'en-GB' } as const;
