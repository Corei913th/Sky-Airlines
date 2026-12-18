import type { Ref } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

type TravellersHeaderProps = Readonly<{
  headingRef: Ref<HTMLHeadingElement>;
  count: number;
  atLimit: boolean;
  limit: number;
  onAdd: () => void;
}>;

export function TravellersHeader({
  headingRef,
  count,
  atLimit,
  limit,
  onAdd,
}: TravellersHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
          {count} {count === 1 ? 'voyageur enregistré' : 'voyageurs enregistrés'}
        </h2>
      </div>
      <div className="space-y-2 sm:text-right">
        <Button
          className="h-12 w-full text-base font-bold sm:w-auto"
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
    </div>
  );
}
