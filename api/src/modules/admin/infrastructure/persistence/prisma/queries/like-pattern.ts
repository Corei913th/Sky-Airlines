// What `LIKE` reads as a wildcard or an escape.
const LIKE_SPECIALS = /[\\%_]/g;

/** A "contains" pattern for `ILIKE` in which the searched text matches only itself. */
export const likePattern = (text: string): string => `%${text.replace(LIKE_SPECIALS, '\\$&')}%`;
