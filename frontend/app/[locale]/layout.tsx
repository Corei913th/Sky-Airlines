import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import localFont from 'next/font/local';
import '../globals.css';
import { cn } from '@/lib/utils';
import { Providers } from '../providers';
import { Header } from '@/components/layout/header';
import { BottomNav } from '@/components/layout/bottom-nav';
import { Footer } from '@/components/layout/footer';
import { NavigationProgress } from '@/components/navigation-progress';
import { Suspense } from 'react';
import { APP_NAME, METADATA } from '@/constants/app';
import { Locale } from '@sky-airlines/contracts';

// The font files are part of the project (fonts/), not downloaded at build time: a build
// no longer depends on the network. One variable file per family covers every weight.
const inter = localFont({
  src: '../../fonts/inter-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-inter',
  display: 'swap',
});

const archivo = localFont({
  src: '../../fonts/archivo-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-archivo',
  display: 'swap',
});

type LayoutProps = Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    metadataBase: new URL(METADATA.URL),
    title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
    description: t('description'),
    openGraph: {
      type: 'website',
      siteName: APP_NAME,
      locale: locale === Locale.FR ? 'fr_CM' : 'en_US',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: APP_NAME }],
    },
    twitter: { card: 'summary_large_image' },
    icons: {
      icon: [
        { url: '/favicon_io/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/favicon_io/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      ],
      apple: '/favicon_io/apple-touch-icon.png',
    },
    manifest: '/favicon_io/site.webmanifest',
  };
}

export default async function RootLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={cn(inter.variable, archivo.variable)}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <NextIntlClientProvider>
          <Providers>
            <Suspense>
              <NavigationProgress />
            </Suspense>
            <div className="flex min-h-screen w-full flex-col">
              <Header />
              <main className="w-full flex-1">{children}</main>
              <Footer />
              <BottomNav />
            </div>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
