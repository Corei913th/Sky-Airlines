import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { StepIndicator } from './step-indicator';

export function FormHeader({ offerId }: Readonly<{ offerId: string }>) {
  return (
    <div className="space-y-3">
      <Link
        href={ROUTES.offer(offerId)}
        className="inline-block rounded-md py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        ← Retour au vol
      </Link>
      <StepIndicator />
      <h1 className="text-3xl font-bold">Qui voyage ?</h1>
    </div>
  );
}
