/* eslint-disable no-console -- the one place allowed to touch console.* directly */
const PRODUCTION = 'production';
const isDev = process.env.NODE_ENV !== PRODUCTION;

/**
 * The only place in the app allowed to call `console.*` directly. Swap the bodies below for a
 * real error-reporting service (Sentry, etc.) later — call sites never change.
 */
export const logger = {
  error(message: string, context?: unknown) {
    if (isDev) console.error(`[Sky Airlines] ${message}`, context);
  },
  warn(message: string, context?: unknown) {
    if (isDev) console.warn(`[Sky Airlines] ${message}`, context);
  },
};
