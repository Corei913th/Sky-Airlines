import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Plane, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { Airport } from "../types/flight.type";

export type CityAirportAutosuggestProps = {
  // Résultats de recherche à afficher
  searchResults: {
    items: Airport[];
    page: number;
    total: number;
    hasNext: boolean;
    hasPrev: boolean;
    loading: boolean;
    apiRestricted?: boolean;
  };
  // Gestionnaires d'événements
  onSelect: (airport: Airport) => void;
  onPageChange?: (page: number) => void;
  // Contrôle du popover
  open: boolean;
  onClose: () => void;
};

export default function CityAirportAutosuggest({
  searchResults,
  onSelect,
  onPageChange,
  open,
  onClose,
}: CityAirportAutosuggestProps) {
  const items = searchResults.items;
  const page = searchResults.page;
  const total = searchResults.total;
  const hasNext = searchResults.hasNext;
  const hasPrev = searchResults.hasPrev;
  const loading = searchResults.loading;

  const handleSelect = (airport: Airport) => {
    onSelect(airport);
    onClose();
  };

  const infoText = useMemo(() => {
    if (loading) return "Recherche...";
    if (!items.length) return "Aucun résultat";
    return `${total} résultat(s)`;
  }, [loading, items.length, total]);

  if (!open) return null;

  return (
    <div className="p-2 min-h-fit">
      <div className="flex items-center justify-between px-1 pb-2">
        <span className="text-xs text-muted-foreground">{infoText}</span>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={!hasPrev || loading}
            onClick={() => onPageChange?.(Math.max(1, page - 1))}
          >
            <ChevronLeft className="text-gray-600" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={!hasNext || loading}
            onClick={() => onPageChange?.(page + 1)}
          >
            <ChevronRight className="text-gray-600" />
          </Button>
        </div>
      </div>

      <div className="max-h-60 overflow-y-auto divide-y">
        {loading && (
          <div className="py-6 text-center text-sm text-muted-foreground">
            Chargement...
          </div>
        )}
        {!loading &&
          items.map((a) => (
            <button
              key={`${a.iataCode}-${a.cityName}`}
              type="button"
              className="w-full px-3 py-2 text-left hover:bg-gray-50 transition-colors"
              onClick={() => handleSelect(a)}
            >
              <div className="flex items-center justify-between min-w-0 flex-1">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Plane className="w-4 h-4 text-primary shrink-0" />
                  <span className="font-mono text-gray-600 text-xs bg-gray-100 px-1.5 py-0.5 rounded shrink-0">
                    {a.iataCode}
                  </span>
                  <span className="font-medium text-gray-600 truncate min-w-0 flex-1">
                    {a.cityName}
                  </span>
                </div>
                <MapPin className="w-3 h-3 text-gray-400 shrink-0 ml-2" />
              </div>
            </button>
          ))}
      </div>
    </div>
  );
}
