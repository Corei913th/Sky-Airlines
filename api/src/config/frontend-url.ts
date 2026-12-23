import { ENV } from './env';

/** Absolute URL of a frontend page or file; the first origin of `FRONTEND_URL` is the public one. */
export const frontendUrl = (path: string): string =>
  `${ENV.FRONTEND_URL.split(',')[0].trim()}${path}`;
