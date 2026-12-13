import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PageStepper({
  page,
  count,
  onChange,
}: Readonly<{ page: number; count: number; onChange: (page: number) => void }>) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">
        Page {page} sur {count}
      </span>
      <Button
        variant="outline"
        size="icon"
        aria-label="Page précédente"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft />
      </Button>
      <Button size="sm" disabled={page === count} onClick={() => onChange(page + 1)}>
        Suivant
        <ChevronRight />
      </Button>
    </div>
  );
}
