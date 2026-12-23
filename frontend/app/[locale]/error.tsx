'use client';

import { useEffect } from 'react';
import { CloudOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusCard } from '@/components/status-card';
import { logger } from '@/lib/logger';
import { ROUTES } from '@/constants/routes';

export default function ErrorPage({ error, reset }: Readonly<{ error: Error; reset: () => void }>) {
  useEffect(() => {
    logger.error('Page crashed', error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <StatusCard
        icon={CloudOff}
        title="Un petit contretemps"
        description="Cette page n’a pas pu s’afficher. Réessayez, ou revenez à l’accueil."
      >
        <Button onClick={reset}>Réessayer</Button>
        {/* A full reload: it also recovers when the app shell itself is what failed. */}
        <Button variant="ghost" onClick={() => window.location.assign(ROUTES.home)}>
          Retour à l’accueil
        </Button>
      </StatusCard>
    </div>
  );
}
