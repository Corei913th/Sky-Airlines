'use client';

import { usePathname } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import './globals.css';
import ErrorPage from './[locale]/error';
import en from '@/messages/en.json';
import fr from '@/messages/fr.json';

// Replaces the root layout when it is what crashed, so it brings its own document, styles and texts.
export default function GlobalError(props: Readonly<{ error: Error; reset: () => void }>) {
  const locale = usePathname().split('/')[1] === 'en' ? 'en' : 'fr';
  return (
    <html lang={locale}>
      <body className="antialiased">
        <NextIntlClientProvider locale={locale} messages={locale === 'en' ? en : fr}>
          <ErrorPage {...props} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
