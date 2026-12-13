import { Calendar, Clock, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FlightDetailsHeaderProps {
  details: {
    date: string;
    route: {
      from: string;
      to: string;
      fromCode: string;
      toCode: string;
    };
  };
  onBack?: () => void;
}

const FlightDetailsHeader = ({ details, onBack }: FlightDetailsHeaderProps) => (
  <div className="bg-linear-to-r from-primary to-primary/80 text-primary-foreground py-8 shadow-lg mb-6">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-4">
        {onBack && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="text-primary-foreground hover:bg-primary-foreground/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
        )}
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            {details.route.from} → {details.route.to}
          </h1>
          <div className="flex items-center gap-4 text-sm text-primary-foreground/80">
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {details.date}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Heures locales
            </span>
          </div>
        </div>

        <div className="bg-primary-foreground/10 px-4 py-3 rounded-xl backdrop-blur-sm">
          <p className="text-xs text-primary-foreground/70 uppercase tracking-wide mb-1">
            Route
          </p>
          <p className="text-lg font-bold">
            {details.route.fromCode} → {details.route.toCode}
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default FlightDetailsHeader;
