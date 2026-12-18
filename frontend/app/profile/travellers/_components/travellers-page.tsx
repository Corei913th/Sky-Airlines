'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleAlert, Plus } from 'lucide-react';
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

// The API refuses a 21st saved traveller.
const MAX_TRAVELLERS = 20;

type Editing = PassengerProfile | 'new' | null;

export function TravellersPage() {
  const { data, isLoading, error, refetch } = usePassengers();
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<PassengerProfile | null>(null);
  const atLimit = (data?.length ?? 0) >= MAX_TRAVELLERS;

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
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Mes voyageurs</h2>
          <p className="text-sm text-muted-foreground">
            Gagnez du temps à la réservation : ces personnes seront proposées à l’étape Voyageurs.
          </p>
        </div>
        <div className="space-y-1 sm:text-right">
          <Button className="h-11" disabled={atLimit || !data} onClick={() => setEditing('new')}>
            <Plus />
            Ajouter un voyageur
          </Button>
          {atLimit && (
            <p className="text-sm text-muted-foreground">
              Vous avez atteint la limite de {MAX_TRAVELLERS} voyageurs.
            </p>
          )}
        </div>
      </div>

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
              layout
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
      {deleting && <DeleteTravellerDialog passenger={deleting} onClose={() => setDeleting(null)} />}
    </>
  );
}
