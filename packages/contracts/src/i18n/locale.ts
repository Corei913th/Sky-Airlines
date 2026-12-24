/** The languages of both sites. */
export const Locale = {
  FR: 'fr',
  EN: 'en',
} as const;
export type Locale = (typeof Locale)[keyof typeof Locale];
