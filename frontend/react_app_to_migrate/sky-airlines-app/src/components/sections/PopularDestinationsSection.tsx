import { MapPin, Star, ArrowRight, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const destinations = [
  {
    id: 1,
    name: 'Bali',
    country: 'Indonésie',
    description: 'Paradis tropical avec plages immaculées et culture riche',
    image: '/aeroplane.jpg',
    price: 899,
    rating: 4.8,
    reviews: 2847
  },
  {
    id: 2,
    name: 'Santorin',
    country: 'Grèce',
    description: 'Couchers de soleil époustouflants et architecture blanche',
    image: '/aeroplane.jpg',
    price: 1299,
    rating: 4.9,
    reviews: 3562
  },
  {
    id: 3,
    name: 'Tokyo',
    country: 'Japon',
    description: 'Métropole moderne aux traditions ancestrales',
    image: '/aeroplane.jpg',
    price: 1199,
    rating: 4.7,
    reviews: 4123
  },
  {
    id: 4,
    name: 'New York',
    country: 'États-Unis',
    description: 'La ville qui ne dort jamais, aux possibilités infinies',
    image: '/aeroplane.jpg',
    price: 699,
    rating: 4.6,
    reviews: 5891
  }
];

export default function PopularDestinationsSection() {
  return (
    <section id="destinations" className="py-20 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête de section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Plane className="w-4 h-4" />
            <span>Destinations populaires</span>
          </div>
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Où souhaitez-vous voyager ?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Découvrez nos destinations les plus prisées et commencez à planifier votre prochaine aventure
          </p>
        </div>

        {/* Grille de destinations */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {destinations.map((destination) => (
            <Card
              key={destination.id}
              className="group overflow-hidden hover:shadow-2xl transition-all duration-300 border-0 p-0 rounded-sm"
            >
              {/* Image avec overlay */}
              <div className="relative h-56 overflow-hidden">
                <img
                  src={destination.image}
                  alt={`${destination.name}, ${destination.country}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/20 to-transparent" />

                {/* Badge prix */}
                <div className="absolute top-4 right-4">
                  <Badge className="bg-primary text-primary-foreground shadow-lg backdrop-blur-sm">
                    À partir de {destination.price}€
                  </Badge>
                </div>

                {/* Nom de la destination en overlay */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-center gap-2 text-white mb-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-xs font-medium">{destination.country}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white">
                    {destination.name}
                  </h3>
                </div>
              </div>

              {/* Contenu de la carte */}
              <div className="p-5 space-y-4">
                {/* Description */}
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {destination.description}
                </p>

                {/* Note et avis */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-semibold text-foreground">
                      {destination.rating}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    ({destination.reviews.toLocaleString()} avis)
                  </span>
                </div>

                {/* Bouton CTA */}
                <Button
                  className="w-full group/button"
                  size="lg"
                >
                  <span>Réserver maintenant</span>
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/button:translate-x-1" />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* CTA voir toutes les destinations */}
        <div className="text-center mt-12">
          <Button
            variant="outline"
            size="lg"
            className="gap-2"
          >
            Voir toutes les destinations
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}