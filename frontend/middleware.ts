import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

// Skips Next's own files and the files served as they are; any other address, dotted or not, is a page.
export const config = {
  matcher: '/((?!_next|_vercel|.*\\.(?:ico|png|jpg|jpeg|webp|avif|svg|txt|xml|webmanifest)$).*)',
};
