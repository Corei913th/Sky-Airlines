import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PassengerFormDialog } from "./PassengerFormDialog";
import { BaggageSelectionCard } from "./BaggageSelectionCard";
import {
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit2,
  Luggage,
} from "lucide-react";
import {
  Passenger,
  BaggageOption,
  BaggageOptionId,
} from "@/features/bookings/types/booking.type";

interface PassengerCardProps {
  passenger: Passenger;
  index: number;
  isExpanded: boolean;
  baggageOptions: BaggageOption[];
  onToggle: () => void;
  onRemove: () => void;
  onBaggageChange: (baggage: BaggageOptionId) => void;
  onEdit: (data: Partial<Passenger>) => void;
  canRemove: boolean;
  isAdult?: boolean;
  isChild?: boolean;
  isInfant?: boolean;
}

export const PassengerCard = ({
  passenger,
  index,
  isExpanded,
  baggageOptions,
  onToggle,
  onRemove,
  onBaggageChange,
  onEdit,
  canRemove,
  isAdult = false,
  isChild = false,
  isInfant = false,
}: PassengerCardProps) => {
  const isComplete =
    passenger.firstName && passenger.lastName && passenger.dateOfBirth;

  return (
    <Card className="overflow-hidden bg-transparent h-fit">
      <Collapsible open={isExpanded} onOpenChange={onToggle}>
        {/* Header - Toujours visible */}
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-3 flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${isComplete
                  ? "bg-success/10 text-success"
                  : "bg-destructive/10 text-destructive"
                  }`}
              >
                {isComplete ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <AlertCircle className="w-5 h-5" />
                )}
              </div>

              <div className="text-left flex-1">
                <p className="font-semibold text-foreground">
                  {passenger.firstName && passenger.lastName
                    ? `${passenger.firstName} ${passenger.lastName}`
                    : `Passager ${index + 1}`}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {!isComplete && <span>Informations incomplètes</span>}
                  {isComplete && passenger.baggage !== "none" && (
                    <span className="flex items-center gap-1">
                      <Luggage className="w-3 h-3" />
                      {
                        baggageOptions.find((b) => b.id === passenger.baggage)
                          ?.label
                      }
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isExpanded ? (
                <ChevronUp className="w-5 h-5 text-muted-foreground" />
              ) : (
                <ChevronDown className="w-5 h-5 text-muted-foreground" />
              )}
            </div>
          </div>
        </CollapsibleTrigger>

        {/* Contenu détaillé - Collapsible */}
        <CollapsibleContent>
          <div className="border-t border-border p-4 bg-muted/20 space-y-4">
            {/* Actions rapides */}
            <div className="flex gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="xs"
                    className="flex-1 h-11 border-dashed"
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    Modifier les informations
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl  max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Passager {index + 1}</DialogTitle>
                    <DialogDescription>
                      Remplissez tous les champs obligatoires pour ce passager.
                    </DialogDescription>
                  </DialogHeader>
                  {/* Le formulaire complet sera ici dans le Dialog */}
                  <PassengerFormDialog
                    passenger={passenger}
                    countries={[
                      "Cameroun",
                      "France",
                      "États-Unis",
                      "Canada",
                      "Royaume-Uni",
                      "Allemagne",
                      "Italie",
                      "Espagne",
                      "Belgique",
                      "Suisse",
                    ]}
                    onSave={(data) => {
                      onEdit(data);
                    }}
                    isAdult={isAdult}
                    isChild={isChild}
                    isInfant={isInfant}
                  />
                </DialogContent>
              </Dialog>

              {canRemove && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRemove}
                  className="h-11 border-dashed text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer
                </Button>
              )}
            </div>

            {/* Sélection des bagages avec le composant dédié */}
            <div className="space-y-3">
              <BaggageSelectionCard
                passenger={passenger}
                index={index}
                baggageOptions={baggageOptions}
                updateBaggage={(_, baggage) => onBaggageChange(baggage)}
              />
            </div>

            {/* Résumé rapide si complet */}
            {isComplete && (
              <div className="pt-3 border-t border-border">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">Né(e) le:</span>
                    <span className="ml-2 font-medium">
                      {passenger.dateOfBirth || "-"}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Genre:</span>
                    <span className="ml-2 font-medium">
                      {passenger.gender || "-"}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Nationalité:</span>
                    <span className="ml-2 font-medium">
                      {passenger.nationality || "-"}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Passeport:</span>
                    <span className="ml-2 font-medium">
                      {passenger.passportNumber || "-"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};
