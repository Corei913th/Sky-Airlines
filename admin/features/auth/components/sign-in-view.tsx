'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useSession } from '@/hooks/queries/auth/use-session';
import { returnPath } from '@/lib/return-path';
import { Icons } from '@/components/icons';
import { LanguageSwitch } from '@/components/layout/language-switch';
import { ThemeModeToggle } from '@/components/themes/theme-mode-toggle';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { InteractiveGridPattern } from './interactive-grid';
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
      <div className="absolute top-4 right-4 flex items-center gap-1">
        <TooltipProvider>
          <LanguageSwitch />
          <ThemeModeToggle />
        </TooltipProvider>
      </div>
      <div className="bg-sidebar relative hidden h-full flex-col p-10 lg:flex dark:border-r">
        <div className="text-sidebar-foreground relative z-20 flex items-center gap-2 text-lg font-medium">
          <Icons.send className="size-6" />
          {t('app.name')}
        </div>
        <InteractiveGridPattern
          className={cn(
            'mask-[radial-gradient(400px_circle_at_center,white,transparent)]',
            'inset-x-0 inset-y-[0%] h-full skew-y-12',
          )}
        />
        <div className="text-sidebar-foreground relative z-20 mt-auto space-y-1">
          <p className="text-lg">{t('app.area')}</p>
          <p className="text-sidebar-foreground/70 text-sm">{t('login.text')}</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-4 lg:p-8">
        <SignInForm />
      </div>
    </main>
  );
}
