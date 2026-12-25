'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useSession } from '@/hooks/queries/auth/use-session';
import { returnPath } from '@/lib/return-path';
import { LanguageSwitch } from '@/components/layout/language-switch';
import { ThemeModeToggle } from '@/components/themes/theme-mode-toggle';
import { TooltipProvider } from '@/components/ui/tooltip';
import { SignInForm } from './sign-in-form';

export function SignInView() {
  const t = useTranslations();
  const router = useRouter();
  const { data: user } = useSession();

  // Already signed in: the form has nothing to ask.
  useEffect(() => {
    if (user) router.replace(returnPath(new URLSearchParams(window.location.search).get('next')));
  }, [user, router]);

  return (
    <main className="relative grid min-h-screen overflow-hidden lg:grid-cols-2">
      <div className="absolute top-4 right-4 z-20 flex items-center gap-1">
        <TooltipProvider>
          <LanguageSwitch />
          <ThemeModeToggle />
        </TooltipProvider>
      </div>
      <div className="relative hidden h-full flex-col justify-end p-10 lg:flex">
        <Image src="/auth-sky.jpg" alt="" fill priority sizes="50vw" className="object-cover" />
        {/* Keeps the text readable over the sky. */}
        <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />
        <div className="relative z-10 space-y-1 text-white">
          <p className="text-2xl font-semibold">{t('app.name')}</p>
          <p className="text-lg">{t('app.area')}</p>
          <p className="text-sm text-white/80">{t('login.text')}</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-4 lg:p-8">
        <SignInForm />
      </div>
    </main>
  );
}
