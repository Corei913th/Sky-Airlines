import { Plus, Users } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';

export function TravellersEmpty({ onAdd }: Readonly<{ onAdd: () => void }>) {
  return (
    <EmptyState
      icon={Users}
      title="Aucun voyageur enregistré"
      description="Gagnez du temps à la réservation : ces personnes seront proposées à l’étape Voyageurs."
    >
      <Button className="h-12 w-full text-base font-bold sm:w-auto" onClick={onAdd}>
        <Plus aria-hidden className="size-5" />
        Ajouter un voyageur
      </Button>
    </EmptyState>
  );
}
