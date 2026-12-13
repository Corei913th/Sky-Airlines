import { Calendar, Users } from "lucide-react";

type Props = {
  origin: string;
  destination: string;
  dateLabel: string;
  paxLabel: string;
  onEdit?: () => void;
};

export default function ResultsHeader({ origin, destination, dateLabel, paxLabel, onEdit }: Props) {
  return (
    <div className="bg-linear-to-r from-blue-900 to-blue-800 text-white py-6 shadow-lg min-w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              {origin} → {destination}
            </h1>
            <div className="flex items-center gap-6 text-sm text-blue-100">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {dateLabel}
              </span>
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                {paxLabel}
              </span>
            </div>
          </div>
          {onEdit && (
            <button onClick={onEdit} className="px-3 py-2 text-sm rounded-md bg-white/10 border border-white/30 text-white hover:bg-white/20">
              Modifier la recherche
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
