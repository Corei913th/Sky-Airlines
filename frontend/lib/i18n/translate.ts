import { en } from './en';
import { fr } from './fr';

const CATALOGS = { fr, en };
// A value to fill in, written `{name}` in a message.
const PLACEHOLDER = /\{(\w+)\}/g;

export type Locale = keyof typeof CATALOGS;
export type MessageKey = keyof typeof fr;

/**
 * The text of a message in a language. The only door to the catalogues: a translation library plugs in here.
 *
 * @param key The message wanted.
 * @param values What to put in its `{name}` places; an unfilled one stays as written.
 * @param locale The language, French until the app lets people choose.
 * @returns {string} The message.
 */
export function translate(
  key: MessageKey,
  values: Record<string, string> = {},
  locale: Locale = 'fr',
): string {
  return CATALOGS[locale][key].replace(PLACEHOLDER, (place, name) => values[name] ?? place);
}
