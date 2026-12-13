import { Star, CheckCircle2, Info, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Provider {
  id: string;
  name: string;
  logo?: string;
  price: number;
  rating?: number;
  reviews?: number;
  recommended?: boolean;
  features?: string[];
}

interface ProvidersPanelProps {
  providers?: Provider[];
  onSelectProvider?: (providerId: string) => void;
}

export const ProvidersPanel = ({
  providers = [],
  onSelectProvider,
}: ProvidersPanelProps) => {
  // Données de démonstration si aucun provider n'est fourni
  const defaultProviders: Provider[] = [
    {
      id: "1",
      name: "lastminute.com",
      price: 618,
      rating: 4.6,
      reviews: 911,
      recommended: true,
      features: ["Annulation gratuite", "Support 24/7"],
    },
    {
      id: "2",
      name: "Booking.com",
      price: 640,
      rating: 4.9,
      reviews: 1815,
      recommended: true,
      features: ["Support chat", "Meilleur prix garanti"],
    },
    {
      id: "3",
      name: "Opodo",
      price: 633,
      rating: 2.9,
      reviews: 493,
      features: ["Assistance 24h/24, 7j/7"],
    },
  ];

  const displayProviders = providers.length > 0 ? providers : defaultProviders;

  return (
    <div className="lg:col-span-1 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground mb-2">
          Choisir une offre
        </h2>
        <p className="text-sm text-muted-foreground">
          Comparez les prix et réservez en toute confiance
        </p>
      </div>

      <div className="space-y-3">
        {displayProviders.map((provider) => (
          <Card
            key={provider.id}
            className="p-5 hover:shadow-lg transition-shadow"
          >
            <div className="space-y-4">
              {/* En-tête du provider */}
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-foreground">
                      {provider.name}
                    </h3>
                    {provider.recommended && (
                      <Badge className="bg-primary/10 text-primary border-primary/20">
                        Recommandé
                      </Badge>
                    )}
                  </div>

                  {provider.rating && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span className="text-sm font-medium">
                          {provider.rating}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        ({provider.reviews?.toLocaleString()} avis)
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Caractéristiques */}
              {provider.features && provider.features.length > 0 && (
                <div className="space-y-1">
                  {provider.features.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 text-xs text-muted-foreground"
                    >
                      <CheckCircle2 className="w-3 h-3 text-success" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Prix et action */}
              <div className="flex items-center justify-between pt-3 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    À partir de
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {provider.price} €
                  </p>
                </div>

                <Button
                  onClick={() => onSelectProvider?.(provider.id)}
                  className="gap-2"
                >
                  Sélectionner
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Informations légales */}
      <Card className="p-5 bg-muted/30 border-muted">
        <div className="space-y-3 text-xs text-muted-foreground">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-info" />
            <div className="space-y-2">
              <p>
                <strong className="text-foreground">
                  Prix vérifiés quotidiennement.
                </strong>{" "}
                Les prix peuvent changer selon la disponibilité au moment de la
                réservation.
              </p>
              <p>
                <strong className="text-foreground">
                  Enregistrement de bagages ?
                </strong>{" "}
                Suppléments bagages susceptibles d'être appliqués selon la
                compagnie.
              </p>
              <p>
                <strong className="text-foreground">Paiement sécurisé.</strong>{" "}
                Tous nos partenaires utilisent un cryptage SSL pour protéger vos
                données.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Support */}
      <div className="text-center text-xs text-muted-foreground">
        <p>Besoin d'aide pour choisir ?</p>
        <Button variant="link" size="sm" className="h-auto p-0 mt-1">
          Contactez notre équipe
        </Button>
      </div>
    </div>
  );
};
