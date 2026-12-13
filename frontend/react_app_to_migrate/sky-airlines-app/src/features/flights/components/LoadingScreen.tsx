import { Plane } from "lucide-react";

interface LoadingScreenProps {
  title?: string;
  message?: string;
}

export const LoadingScreen = ({
  title = "Chargement des détails du vol",
  message = "Veuillez patienter quelques instants...",
}: LoadingScreenProps) => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="text-center max-w-md px-4">
      <div className="relative mb-8">

        <div className="w-20 h-20 mx-auto relative">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Plane className="w-8 h-8 text-primary animate-pulse" />
          </div>
        </div>
      </div>

      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  </div>
);
