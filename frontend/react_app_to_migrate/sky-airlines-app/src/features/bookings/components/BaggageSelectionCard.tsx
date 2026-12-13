import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { CheckCircle2 } from "lucide-react";
import {
  Passenger,
  BaggageOption,
  BaggageOptionId,
} from "@/features/bookings/types/booking.type";

export type BaggageSelectionCardProps = {
  passenger: Passenger;
  index: number;
  baggageOptions: BaggageOption[];
  updateBaggage: (id: number, baggage: BaggageOptionId) => void;
};

export function BaggageSelectionCard({
  passenger,
  index,
  baggageOptions,
  updateBaggage,
}: BaggageSelectionCardProps) {
  return (
    <Card className="p-6">
      <div className="space-y-3 mt-4">
        <div className="flex items-start gap-3 p-3 bg-success/5 border border-success/20 rounded-lg">
          <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-semibold">Bagage cabine inclus</p>
            <p className="text-xs text-muted-foreground mt-1">
              1 bagage à main (max. 10 kg, 55×40×23 cm)
            </p>
          </div>
          <span className="text-sm font-semibold text-success">Inclus</span>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-semibold">
            Bagage en soute (optionnel)
          </Label>
          <div className="grid gap-3">
            {baggageOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => updateBaggage(passenger.id, option.id)}
                className={`flex items-center justify-between p-4 rounded-lg border-2 ${
                  passenger.baggage === option.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      passenger.baggage === option.id
                        ? "border-primary bg-primary"
                        : "border-muted-foreground"
                    }`}
                  >
                    {passenger.baggage === option.id && (
                      <div className="w-2.5 h-2.5 rounded-full bg-primary-foreground" />
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold">{option.label}</p>
                    {option.id === "23kg" && (
                      <span className="text-xs text-primary">Recommandé</span>
                    )}
                  </div>
                </div>
                <span className="font-bold">
                  {option.price === 0 ? "Gratuit" : `${option.price} XAF`}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
