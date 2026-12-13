import { Card } from "@/components/ui/card";
import { Shield } from "lucide-react";

export function TrustMessage() {
  return (
    <Card className="p-5 bg-success/10 border-success/20">
      <div className="flex items-start gap-3">
        <Shield className="w-5 h-5 text-success mt-0.5" />
        <div>
          <p className="text-sm font-semibold">Réservation sécurisée et transparente</p>
          <p className="text-xs text-muted-foreground">
            Prix final garanti sans frais surprises. Données protégées et chiffrées.
          </p>
        </div>
      </div>
    </Card>
  );
}
