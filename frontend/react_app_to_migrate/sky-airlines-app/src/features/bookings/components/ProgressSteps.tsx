import { ChevronRight, CheckCircle2 } from "lucide-react";

export function ProgressSteps() {
  return (
    <div className="bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-center gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-success text-success-foreground flex items-center justify-center text-sm font-semibold">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-sm text-muted-foreground">Vol sélectionné</span>
          </div>

          <ChevronRight className="w-4 h-4 text-muted-foreground" />

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
              2
            </div>
            <span className="text-sm font-semibold">Passagers & Bagages</span>
          </div>

          <ChevronRight className="w-4 h-4 text-muted-foreground" />

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-sm font-semibold">
              3
            </div>
            <span className="text-sm text-muted-foreground">Paiement</span>
          </div>
        </div>
      </div>
    </div>
  );
}
