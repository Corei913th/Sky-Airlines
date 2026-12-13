import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, Shield } from "lucide-react";
import {
  Passenger,
  BaggageOption,
} from "@/features/bookings/types/booking.type";
import { useBooking } from "../hooks/useBooking";

export type SummarySidebarProps = {
  passengers: Passenger[];
  baggageOptions: BaggageOption[];
  calculateTotal: () => number;
  onPrimaryAction?: () => void;
  primaryActionLabel?: string;
};

export function SummarySidebar({
  passengers,
  baggageOptions,
  calculateTotal,
  onPrimaryAction,
  primaryActionLabel,
}: SummarySidebarProps) {
  const checkedBaggageTotal = passengers.reduce((sum, p) => {
    const option = baggageOptions.find((o) => o.id === p.baggage);
    return sum + (option?.price || 0);
  }, 0);

  const { selectedFlight } = useBooking();

  const price = Number(selectedFlight?.data?.price.total) || 0;
  const currency = selectedFlight?.data?.price.currency ?? "XAF";

  return (
    <Card className="p-6 sticky top-6 h-fit max-w-lg w-md">
      <h3 className="text-lg font-bold mb-4">Récapitulatif</h3>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">
            {passengers.length} × Billet ({price} {currency})
          </span>
          <span className="font-semibold">
            {price * passengers.length} {currency}
          </span>
        </div>
        {checkedBaggageTotal > 0 && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Bagages en soute</span>
            <span className="font-semibold">
              {checkedBaggageTotal} {currency}
            </span>
          </div>
        )}
      </div>

      <div className="pt-4 border-t mt-4">
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-lg font-bold">Total</span>
          <span className="text-2xl font-bold text-primary">
            {calculateTotal()} {currency}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          Prix TTC, tous frais inclus
        </p>
      </div>

      <Button className="w-full h-14 mt-4" onClick={onPrimaryAction}>
        <CreditCard className="text-white" />{" "}
        {primaryActionLabel ?? "Procéder au paiement"}
      </Button>

      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-3">
        <Shield className="w-4 h-4 text-success" />
        <span>Paiement sécurisé SSL 256-bit</span>
      </div>
    </Card>
  );
}
