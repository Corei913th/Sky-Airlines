import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

// Skips Next's own files and anything with a dot (images, favicon).
export const config = { matcher: '/((?!_next|_vercel|.*\\..*).*)' };
