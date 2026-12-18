import type { Ref } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

type TravellersHeaderProps = Readonly<{
  headingRef: Ref<HTMLHeadingElement>;
  showAdd: boolean;
  atLimit: boolean;
  limit: number;
  onAdd: () => void;
}>;

export function TravellersHeader({
  headingRef,
  showAdd,
  atLimit,
  limit,
  onAdd,
}: TravellersHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-none">
          Mes voyageurs
        </h2>
        <p className="text-sm text-muted-foreground">
          Gagnez du temps à la réservation : ces personnes seront proposées à l’étape Voyageurs.
        </p>
      </div>
      {showAdd && (
        <div className="space-y-1 sm:text-right">
          <Button className="h-11" disabled={atLimit} onClick={onAdd}>
            <Plus />
            Ajouter un voyageur
          </Button>
          {atLimit && (
            <p className="text-sm text-muted-foreground">
              Vous avez atteint la limite de {limit} voyageurs.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
