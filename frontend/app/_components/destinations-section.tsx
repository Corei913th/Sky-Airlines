import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MapPin, Plane, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';

// Illustrative picks, not a ranking — the backend doesn't build search-history-based
// popularity yet (ADR 0003 "not built yet"). Each card links straight into the real search.
const DESTINATIONS = [
  {
    code: 'CDG',
    name: 'Paris',
    country: 'France',
    description: 'Ville lumière, musées et gastronomie au rendez-vous',
    from: '245 000 FCFA',
    rating: 4.8,
    reviews: 2847,
    image:
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=800&auto=format&fit=crop',
  },
  {
    code: 'DXB',
    name: 'Dubaï',
    country: 'Émirats arabes unis',
    description: 'Gratte-ciels, shopping et luxe au cœur du désert',
    from: '310 000 FCFA',
    rating: 4.7,
    reviews: 1923,
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=800&auto=format&fit=crop',
  },
  {
    code: 'IST',
    name: 'Istanbul',
    country: 'Turquie',
    description: 'Carrefour historique entre Europe et Asie',
    from: '275 000 FCFA',
    rating: 4.6,
    reviews: 1512,
    image:
      'https://images.unsplash.com/photo-1623621534850-d325a1980c7e?q=80&w=800&auto=format&fit=crop',
  },
  {
    code: 'NSI',
    name: 'Yaoundé',
    country: 'Cameroun',
    description: 'Capitale politique, collines et vie locale authentique',
    from: '27 000 FCFA',
    rating: 4.5,
    reviews: 804,
    image:
      'https://images.unsplash.com/photo-1615463669098-521a22047a1e?q=80&w=800&auto=format&fit=crop',
  },
] as const;

export function DestinationsSection() {
  return (
    <section id="destinations" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
            <Plane className="h-4 w-4" />
            <span>Destinations populaires</span>
          </div>
          <h2 className="font-heading mb-4 text-4xl font-bold text-foreground">
            Où souhaitez-vous voyager ?
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Découvrez nos destinations les plus prisées et commencez à planifier votre prochaine
            aventure.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {DESTINATIONS.map((destination) => (
            <Card
              key={destination.code}
              className="group overflow-hidden rounded-sm border-0 p-0 transition-all duration-300 hover:shadow-2xl"
            >
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={destination.image}
                  alt={`${destination.name}, ${destination.country}`}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />

                <div className="absolute top-4 right-4">
                  <Badge className="bg-primary text-primary-foreground shadow-lg backdrop-blur-sm">
                    À partir de {destination.from}
                  </Badge>
                </div>

                <div className="absolute right-4 bottom-4 left-4">
                  <div className="mb-1 flex items-center gap-2 text-white">
                    <MapPin className="h-4 w-4" />
                    <span className="text-xs font-medium">{destination.country}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white">{destination.name}</h3>
                </div>
              </div>

              <div className="space-y-4 p-5">
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {destination.description}
                </p>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-semibold text-foreground">
                      {destination.rating}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    ({destination.reviews.toLocaleString('fr-FR')} avis)
                  </span>
                </div>

                <Button
                  size="lg"
                  className="group/button w-full"
                  nativeButton={false}
                  render={<Link href={`${ROUTES.flights}?destination=${destination.code}`} />}
                >
                  <span>Réserver maintenant</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-1" />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button
            variant="outline"
            size="lg"
            className="gap-2"
            nativeButton={false}
            render={<Link href={ROUTES.flights} />}
          >
            Voir toutes les destinations
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
