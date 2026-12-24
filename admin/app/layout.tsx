import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';
import NextTopLoader from 'nextjs-toploader';
import { DEFAULT_THEME, THEMES } from '@/components/themes/theme.config';
import { Providers } from './providers';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'Sky Airlines · Administration',
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const chosen = (await cookies()).get('active_theme')?.value;
  const theme = THEMES.some(({ value }) => value === chosen) ? chosen : DEFAULT_THEME;

  return (
    <html lang={await getLocale()} data-theme={theme} suppressHydrationWarning>
      <body className="bg-background overflow-x-hidden overscroll-none font-sans antialiased">
        <NextTopLoader color="var(--primary)" showSpinner={false} />
        <NextIntlClientProvider>
          <Providers theme={theme}>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
