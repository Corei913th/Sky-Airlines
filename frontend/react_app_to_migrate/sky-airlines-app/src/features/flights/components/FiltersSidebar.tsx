import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export type FiltersSidebarProps = {
  airlines: string[];
  minPriceByStops?: Record<string, number>;
};

export default function FiltersSidebar({ airlines, minPriceByStops }: FiltersSidebarProps) {
  return (
    <div className="lg:col-span-1 space-y-6">
      {/* Escales */}
      <Card className="p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Escales</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox id="direct" />
            <Label htmlFor="direct" className="text-sm cursor-pointer">Direct</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="1-stop" defaultChecked />
            <Label htmlFor="1-stop" className="text-sm cursor-pointer">
              1 escale
              {minPriceByStops?.["1"] && (
                <span className="text-gray-500 ml-2">à partir de {minPriceByStops["1"]} €</span>
              )}
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="2-stops" defaultChecked />
            <Label htmlFor="2-stops" className="text-sm cursor-pointer">
              2+ escales
              {minPriceByStops?.["2+"] && (
                <span className="text-gray-500 ml-2">à partir de {minPriceByStops["2+"]} €</span>
              )}
            </Label>
          </div>
        </div>
      </Card>

      {/* Heures de départ */}
      <Card className="p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Heures de départ</h3>
        <div className="space-y-2 text-sm text-gray-700">
          <p>Aller</p>
          <p className="text-xs text-gray-500">00:00 - 23:59</p>
        </div>
      </Card>

      {/* Compagnies */}
      <Card className="p-5">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center justify-between">
          Compagnies aériennes
          <button className="text-xs text-primary hover:underline">Tout supprimer</button>
        </h3>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {airlines.map((airline) => (
            <div key={airline} className="flex items-center space-x-2">
              <Checkbox id={airline} defaultChecked />
              <Label htmlFor={airline} className="text-sm cursor-pointer flex-1">
                {airline}
              </Label>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
