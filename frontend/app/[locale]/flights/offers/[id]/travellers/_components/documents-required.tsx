import { Link } from '@/i18n/navigation';
import { IdCard } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';

export function DocumentsRequired({ searchHref }: Readonly<{ searchHref: string }>) {
  return (
    <EmptyState
      icon={IdCard}
      title="Ce vol demande une pièce d’identité"
      description="Nous ne pouvons pas réserver ce vol en ligne pour le moment. Choisissez un autre vol."
    >
      <Button className="h-12" nativeButton={false} render={<Link href={searchHref} />}>
        Voir d’autres vols
      </Button>
    </EmptyState>
  );
}
