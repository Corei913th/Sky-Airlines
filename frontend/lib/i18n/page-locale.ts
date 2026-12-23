/** The language of the page, which the layout writes on `<html>`; French on the server. */
export const pageLocale = (): 'fr' | 'en' =>
  typeof document !== 'undefined' && document.documentElement.lang === 'en' ? 'en' : 'fr';

// How numbers and dates are written in each language.
export const INTL_LOCALES = { fr: 'fr-FR', en: 'en-GB' } as const;
