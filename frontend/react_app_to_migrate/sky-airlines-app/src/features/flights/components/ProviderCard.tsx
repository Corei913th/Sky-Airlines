import { Info, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ProviderMock } from "../mocks/flight.mocks";

export default function ProviderCard({ provider }: { provider: ProviderMock }) {
  return (
    <Card className="p-4 hover:shadow-lg transition-shadow">
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl">{provider.logo}</div>
            <div>
              <div className="font-semibold text-gray-900 flex items-center gap-2">
                {provider.name}
                {provider.recommended && (
                  <Badge className="bg-primary text-white text-xs px-2 py-0.5">
                    Prestataire recommandé
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span className="text-xs font-medium">{provider.rating}</span>
                </div>
                <span className="text-xs text-gray-500">/5</span>
                <span className="text-xs text-gray-500">{provider.reviews}</span>
              </div>
            </div>
          </div>
        </div>

        {(provider.support247 || provider.chatSupport) && (
          <div className="text-xs text-gray-600 flex items-center gap-2">
            <Info className="w-3 h-3" />
            {provider.support247 && <span>Assistance client 24 h/24, 7 j/7</span>}
            {provider.chatSupport && <span>Assistance par chat en direct 24 h/24, 7 j/7</span>}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-200">
          <div className="text-2xl font-bold text-gray-900">{provider.price} €</div>
          <Button className="bg-blue-900 hover:bg-blue-800 text-white rounded-lg">
            Sélectionner
          </Button>
        </div>
      </div>
    </Card>
  );
}
