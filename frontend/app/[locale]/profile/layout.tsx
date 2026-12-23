'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useAuthContext } from '@/providers/auth-provider';
import { PageHeader } from '@/components/page-header';
import { ROUTES } from '@/constants/routes';
import { ProfileNav } from './_components/profile-nav';
import { ProfileSkeleton } from './_components/profile-skeleton';

const HEADERS = {
  [ROUTES.profile]: {
    title: 'Mon profil',
    description: 'Modifiez votre nom et changez votre mot de passe.',
  },
  [ROUTES.profileTravellers]: {
    title: 'Mes voyageurs',
    description: 'Enregistrez les personnes avec qui vous voyagez pour réserver plus vite.',
  },
} as const;

export default function ProfileLayout({ children }: Readonly<{ children: ReactNode }>) {
  const router = useRouter();
  const pathname = usePathname();
  const { isConnected, isLoadingProfile } = useAuthContext();

  useEffect(() => {
    if (!isLoadingProfile && !isConnected) {
      router.replace(`${ROUTES.login}?next=${encodeURIComponent(pathname)}`);
    }
  }, [isLoadingProfile, isConnected, pathname, router]);

  if (!isConnected) return <ProfileSkeleton />;

  const header = HEADERS[pathname as keyof typeof HEADERS] ?? HEADERS[ROUTES.profile];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 pb-28 sm:px-6 lg:py-8">
      <div className="mb-6">
        <PageHeader {...header} />
      </div>
      <div className="grid items-start gap-6 md:grid-cols-[14rem_1fr]">
        <ProfileNav />
        <div className="min-w-0 space-y-4 md:space-y-6 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
          {children}
        </div>
      </div>
    </div>
  );
}
