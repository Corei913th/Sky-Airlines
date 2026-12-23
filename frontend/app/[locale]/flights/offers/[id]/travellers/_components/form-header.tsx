import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/constants/routes';
import { PageHeader } from '@/components/page-header';
import { StepIndicator } from '@/components/step-indicator';

export function FormHeader({ offerId }: Readonly<{ offerId: string }>) {
  return (
    <div className="space-y-3">
      <Link
        href={ROUTES.offer(offerId)}
        className="inline-block rounded-md py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        ← Retour au vol
      </Link>
      <StepIndicator current={0} />
      <PageHeader
        title="Qui voyage ?"
        description="Renseignez chaque voyageur, puis vos coordonnées de contact."
      />
    </div>
  );
}
