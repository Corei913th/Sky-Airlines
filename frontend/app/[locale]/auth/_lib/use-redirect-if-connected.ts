import { useEffect } from 'react';
import { useRouter } from '@/i18n/navigation';
import { returnPath } from '@/app/[locale]/auth/login/_lib/return-path';
import { useAuthContext } from '@/providers/auth-provider';
import { ROUTES } from '@/constants/routes';

/** Sends a signed-in visitor away from an auth page; returns true while the page must stay blank. */
export function useRedirectIfConnected(): boolean {
  const router = useRouter();
  const { isConnected, isLoadingProfile } = useAuthContext();

  useEffect(() => {
    if (isConnected) router.replace(returnPath() ?? ROUTES.home);
  }, [isConnected, router]);

  return isLoadingProfile || isConnected;
}
