import { AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ErrorScreenProps {
  title?: string;
  message?: string;
  onBack: () => void;
}

export const ErrorScreen = ({
  title = "Vol non trouvé",
  message = "Désolé, les détails de ce vol ne sont pas disponibles. Il se peut que le vol ait été supprimé ou que l'identifiant soit incorrect.",
  onBack,
}: ErrorScreenProps) => (
  <div className="min-h-screen bg-background flex items-center justify-center p-4">
    <Card className="max-w-md w-full p-8 text-center">
      <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
        <AlertCircle className="w-8 h-8 text-destructive" />
      </div>

      <h2 className="text-2xl font-bold text-foreground mb-3">{title}</h2>

      <p className="text-muted-foreground mb-8">{message}</p>

      <Button onClick={onBack} size="lg" className="w-full">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Retour à la recherche
      </Button>

      <p className="text-xs text-muted-foreground mt-6">
        Besoin d'aide ? Contactez notre support disponible 24/7
      </p>
    </Card>
  </div>
);
