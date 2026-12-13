import { Clock } from "lucide-react";

export default function LayoverAlert({ duration, warning }: { duration: string; warning: string }) {
  return (
    <div className="flex items-start gap-3 py-4 px-4 bg-red-50 border border-red-200 rounded-lg">
      <Clock className="w-5 h-5 text-destructive mt-0.5" />
      <div className="flex-1">
        <div className="font-semibold text-red-900 mb-1">
          {duration} Correspondance à l'aéroport
        </div>
        <div className="text-sm text-red-700">{warning}</div>
      </div>
    </div>
  );
}
