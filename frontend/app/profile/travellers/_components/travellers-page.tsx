'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { CircleAlert } from 'lucide-react';
import type { PassengerProfile } from '@sky-airlines/contracts';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { usePassengers } from '@/hooks/queries/passengers/use-passengers';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { DeleteTravellerDialog } from './delete-traveller-dialog';
import { TravellerCard } from './traveller-card';
import { TravellerDialog } from './traveller-dialog';
import { TravellersEmpty } from './travellers-empty';
import { TravellersHeader } from './travellers-header';

// The API refuses a 21st saved traveller.
const MAX_TRAVELLERS = 20;

type Editing = PassengerProfile | 'new' | null;

export function TravellersPage() {
  const { data, isLoading, error, refetch } = usePassengers();
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<PassengerProfile | null>(null);
  const reduceMotion = useReducedMotion();
  const heading = useRef<HTMLHeadingElement>(null);
  const atLimit = (data?.length ?? 0) >= MAX_TRAVELLERS;

  const onDeleted = () => {
    setDeleting(null);
    requestAnimationFrame(() => heading.current?.focus());
  };

  if (error && !data) {
    return (
      <EmptyState
        icon={CircleAlert}
        title="Impossible de charger vos voyageurs"
        description={getFriendlyErrorMessage(error, 'Réessayez dans un instant.')}
      >
        <Button className="h-11" onClick={() => void refetch()}>
          Réessayer
        </Button>
      </EmptyState>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <TravellersHeader
        headingRef={heading}
        showAdd={data?.length !== 0}
        atLimit={atLimit || !data}
        limit={MAX_TRAVELLERS}
        onAdd={() => setEditing('new')}
      />

      {isLoading && (
        <div className="space-y-3" role="status" aria-label="Chargement">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-24 rounded-xl" />
          ))}
        </div>
      )}

      {data?.length === 0 && <TravellersEmpty onAdd={() => setEditing('new')} />}

      <ul className="space-y-3">
        <AnimatePresence initial={false}>
          {data?.map((passenger) => (
            <motion.li
              key={passenger.id}
              layout={!reduceMotion}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <TravellerCard
                passenger={passenger}
                onEdit={() => setEditing(passenger)}
                onDelete={() => setDeleting(passenger)}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {editing && (
        <TravellerDialog
          passenger={editing === 'new' ? null : editing}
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
