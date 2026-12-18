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
      <Button className="h-11" onClick={onAdd}>
        <Plus />
        Ajouter un voyageur
      </Button>
    </EmptyState>
  );
}
