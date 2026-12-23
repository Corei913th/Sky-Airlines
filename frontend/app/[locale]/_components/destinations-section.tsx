import { useTranslations } from 'next-intl';
import { DESTINATIONS } from '@/constants/destinations';
import { Carousel } from './carousel';
import { DestinationCard } from './destination-card';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

export function DestinationsSection() {
  const t = useTranslations('home.destinations');
  return (
    <section
      id="destinations"
      className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <SectionHeading title={t('title')} text={t('text')} />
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
