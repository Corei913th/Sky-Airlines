'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Link } from '@/i18n/navigation';
import { useRouter } from '@/i18n/navigation';
import { MotionConfig, motion } from 'framer-motion';
import { TimerOff } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useOffer } from '@/hooks/queries/flights/use-offer';
import { ROUTES } from '@/constants/routes';
import { useAuthContext } from '@/providers/auth-provider';
import { clearAllDrafts } from '../_lib/booking-draft';
import { searchUrl } from '../_lib/search-url';
import { DocumentsRequired } from './documents-required';
import { TravellerForm } from './traveller-form';

function TravellersSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="space-y-4">
        <Skeleton className="h-8 w-48 motion-reduce:animate-none" />
        <Skeleton className="h-72 w-full rounded-xl motion-reduce:animate-none" />
        <Skeleton className="h-40 w-full rounded-xl motion-reduce:animate-none" />
      </div>
      <Skeleton className="hidden h-96 rounded-xl motion-reduce:animate-none lg:block" />
    </div>
  );
}

export function TravellerEntry({ id }: Readonly<{ id: string }>) {
  const router = useRouter();
  const t = useTranslations('travellers');
  const offerText = useTranslations('offer');
  const common = useTranslations('common');
  const { user, isConnected, isLoadingProfile } = useAuthContext();
  const { data: offer, isFetching, error, refetch } = useOffer(id);

  useEffect(() => {
    if (isLoadingProfile || isConnected) return;
    clearAllDrafts();
    router.replace(`${ROUTES.login}?next=${encodeURIComponent(ROUTES.travellers(id))}`);
  }, [isLoadingProfile, isConnected, id, router]);

  let content = <TravellersSkeleton />;
  if (isConnected && error && !offer && !isFetching) {
    content = (
      <div role="status">
        <EmptyState icon={TimerOff} title={offerText('gone')} description={t('fareGoneText')}>
          <div className="flex flex-wrap justify-center gap-2">
            <Button className="h-12" nativeButton={false} render={<Link href={ROUTES.flights} />}>
              {common('backToResults')}
            </Button>
            <Button variant="outline" className="h-12" onClick={() => void refetch()}>
              {common('retry')}
            </Button>
          </div>
        </EmptyState>
      </div>
    );
  } else if (isConnected && offer?.identityDocumentsRequired) {
    content = <DocumentsRequired searchHref={searchUrl(offer)} />;
  } else if (isConnected && user && offer) {
    content = <TravellerForm offer={offer} email={user.email} />;
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[70vh] bg-muted/40">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="mx-auto max-w-7xl px-4 py-6 sm:px-6"
        >
          {content}
        </motion.div>
      </div>
    </MotionConfig>
  );
}
