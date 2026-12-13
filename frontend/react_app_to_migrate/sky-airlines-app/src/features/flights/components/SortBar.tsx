import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/components/ui/select";

export type SortValue = "best" | "cheapest" | "fastest";

type Props = {
  sortBy: SortValue;
  onSortChange: (v: SortValue) => void;
  showFilters: boolean;
  onToggleFilters: () => void;
};

const sortOffers = [
  { value: "best", label: "Le meilleur" },
  { value: "cheapest", label: "Le moins cher" },
  { value: "fastest", label: "Le plus rapide" },
]

export default function SortBar({ sortBy, onSortChange, showFilters, onToggleFilters }: Props) {
  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold ">Résultats triés par</span>
            <Select value={sortBy} onValueChange={onSortChange}>
              <SelectTrigger className="w-48 h-10 border-gray-200  rounded-lg  transition-all">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOffers.map((sort => (
                  <SelectItem key={sort.value} value={sort.value}>{sort.label}</SelectItem>
                )))}
              </SelectContent>
            </Select>

          </div>

          <Button
            onClick={onToggleFilters}
            className="gap-2 px-3 py-2 border rounded-md text-sm flex items-center"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtres
            {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
