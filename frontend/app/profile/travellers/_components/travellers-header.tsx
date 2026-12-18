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
        <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
          Mes voyageurs
        </h2>
        <p className="text-sm text-foreground">
          Gagnez du temps à la réservation : ces personnes seront proposées à l’étape Voyageurs.
        </p>
      </div>
      {showAdd && (
        <div className="space-y-1 sm:text-right">
          <Button
            className="h-12 w-full text-base font-bold sm:h-11 sm:w-auto"
            disabled={atLimit}
            onClick={onAdd}
          >
            <Plus aria-hidden className="size-5" />
            Ajouter un voyageur
          </Button>
          {atLimit && (
            <p className="text-sm font-medium text-foreground">
              Vous avez atteint la limite de {limit} voyageurs.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
