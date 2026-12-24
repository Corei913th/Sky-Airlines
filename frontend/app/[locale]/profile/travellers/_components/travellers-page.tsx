'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { CircleAlert } from 'lucide-react';
import type { PassengerProfile } from '@sky-airlines/contracts';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { usePassengers } from '@/hooks/queries/passengers/use-passengers';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { DeleteTravellerDialog } from './delete-traveller-dialog';
import { TravellerDialog } from './traveller-dialog';
import { TravellersEmpty } from './travellers-empty';
import { TravellersHeader } from './travellers-header';
import { TravellersList } from './travellers-list';

// The API refuses a 21st saved traveller.
const MAX_TRAVELLERS = 20;

const NEW_TRAVELLER = 'new';
type Editing = PassengerProfile | typeof NEW_TRAVELLER | null;

export function TravellersPage() {
  const { data, isLoading, error, refetch } = usePassengers();
  const t = useTranslations('profile');
  const common = useTranslations('common');
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<PassengerProfile | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const empty = useRef<HTMLDivElement>(null);
  const atLimit = (data?.length ?? 0) >= MAX_TRAVELLERS;

  const onDeleted = () => {
    setDeleting(null);
    requestAnimationFrame(() => (heading.current ?? empty.current)?.focus());
  };

  if (error && !data) {
    return (
      <EmptyState
        icon={CircleAlert}
        title={t('loadFailed')}
        description={getFriendlyErrorMessage(error, 'failed.load')}
      >
        <Button className="h-12" onClick={() => void refetch()}>
          {common('retry')}
        </Button>
      </EmptyState>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {!!data?.length && (
        <TravellersHeader
          headingRef={heading}
          count={data.length}
          atLimit={atLimit}
          limit={MAX_TRAVELLERS}
          onAdd={() => setEditing(NEW_TRAVELLER)}
        />
      )}

      {isLoading && (
        <div className="space-y-4" role="status" aria-label={common('loading')}>
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-28 rounded-xl" />
          ))}
        </div>
      )}

      {data?.length === 0 && (
        <div ref={empty} tabIndex={-1} className="outline-none">
          <TravellersEmpty onAdd={() => setEditing(NEW_TRAVELLER)} />
        </div>
      )}

      {data && <TravellersList passengers={data} onEdit={setEditing} onDelete={setDeleting} />}

      {editing && (
        <TravellerDialog
          passenger={editing === NEW_TRAVELLER ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <DeleteTravellerDialog
          passenger={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={onDeleted}
        />
      )}
    </MotionConfig>
  );
}
