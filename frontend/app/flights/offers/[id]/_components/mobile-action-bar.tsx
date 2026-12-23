import type { FlightOffer } from '@sky-airlines/contracts';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { ContinueButton } from './continue-button';

export function MobileActionBar({ offer }: Readonly<{ offer: FlightOffer }>) {
  const show = useDisplayAmount();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
      <p className="shrink-0">
        <span className="block text-xs font-medium">Total</span>
        <span className="block text-xl font-bold text-foreground">
          {formatMoney(show(offer.total))}
        </span>
      </p>
      <ContinueButton offer={offer} className="flex-1" />
    </div>
  );
}
