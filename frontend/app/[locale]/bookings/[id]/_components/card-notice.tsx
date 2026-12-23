import { CreditCard } from 'lucide-react';

export function CardNotice() {
  return (
    <p className="flex items-start gap-3 text-sm text-foreground">
      <CreditCard aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
      Vous serez redirigé vers la page de paiement sécurisée de notre partenaire pour saisir votre
      carte. Nous ne recevons jamais vos données de carte.
    </p>
  );
}
