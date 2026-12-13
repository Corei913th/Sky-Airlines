import { Carousel } from './carousel';
import { DestinationCard } from './destination-card';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

// Durations are straight-line estimates from Douala, not schedules.
const DESTINATIONS = [
  { code: 'CDG', slug: 'paris', city: 'Paris', country: 'France', duration: '6 h 30' },
  { code: 'DXB', slug: 'dubai', city: 'Dubaï', country: 'Émirats arabes unis', duration: '7 h 15' },
  { code: 'IST', slug: 'istanbul', city: 'Istanbul', country: 'Turquie', duration: '6 h' },
  { code: 'NSI', slug: 'yaounde', city: 'Yaoundé', country: 'Cameroun', duration: '45 min' },
  { code: 'ABJ', slug: 'abidjan', city: 'Abidjan', country: 'Côte d’Ivoire', duration: '2 h 15' },
  { code: 'DSS', slug: 'dakar', city: 'Dakar', country: 'Sénégal', duration: '4 h 30' },
  { code: 'CMN', slug: 'casablanca', city: 'Casablanca', country: 'Maroc', duration: '5 h 15' },
  { code: 'BRU', slug: 'bruxelles', city: 'Bruxelles', country: 'Belgique', duration: '7 h' },
] as const;

export function DestinationsSection() {
  return (
    <section id="destinations" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        title="Destinations populaires"
        text="Choisissez une ville au départ de Douala, puis votre date."
      />
      <Carousel>
        {DESTINATIONS.map((destination, index) => (
          <li key={destination.code} className="w-64 shrink-0 snap-start sm:w-72">
            <Reveal delay={Math.min(index, 4) * 0.08} className="h-full">
              <DestinationCard destination={destination} />
            </Reveal>
          </li>
        ))}
      </Carousel>
    </section>
  );
}
