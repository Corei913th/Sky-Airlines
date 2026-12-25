import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';
import NextTopLoader from 'nextjs-toploader';
import { Providers } from './providers';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'Sky Airlines · Administration',
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={await getLocale()} data-theme="vercel" suppressHydrationWarning>
      <body className="bg-background overflow-x-hidden overscroll-none font-sans antialiased">
        <NextTopLoader color="var(--primary)" showSpinner={false} />
        <NextIntlClientProvider>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
