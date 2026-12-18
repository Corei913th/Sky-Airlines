'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthContext } from '@/providers/auth-provider';
import { ROUTES } from '@/constants/routes';
import { ProfileNav } from './_components/profile-nav';
import { ProfileSkeleton } from './_components/profile-skeleton';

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

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 pb-28 sm:px-6 lg:py-8">
      <h1 className="mb-4 text-2xl font-bold">Mon compte</h1>
      <div className="grid items-start gap-6 md:grid-cols-[14rem_1fr]">
        <ProfileNav />
        <div className="min-w-0 space-y-4 md:space-y-6 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
          {children}
        </div>
      </div>
    </div>
  );
}
