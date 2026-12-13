import { Card } from "@/components/ui/card";
import { ChevronDown, ChevronUp, Info } from "lucide-react";

export default function PriceInfoCard({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <Card className="p-5">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between text-left"
      >
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-primary" />
          <span className="font-semibold text-gray-900">
            Informations utiles sur les prix
          </span>
        </div>
        {open ? <ChevronUp /> : <ChevronDown />}
      </button>

      {open && (
        <div className="mt-4 text-sm text-gray-600 space-y-2">
          <p>Les prix affichés incluent tous les frais et taxes.</p>
          <p>Ils peuvent changer selon la disponibilité.</p>
        </div>
      )}
    </Card>
  );
}
