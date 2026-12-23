'use client';

import { useTranslations } from 'next-intl';
import { Photo } from './photo';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';
import { useChooseDestination } from './use-choose-destination';

const CATEGORIES = [
  { name: 'beach', slug: 'plage', code: 'ZNZ', city: 'zanzibar' },
  { name: 'adventure', slug: 'aventure', code: 'NBO', city: 'nairobi' },
  { name: 'culture', slug: 'culture', code: 'IST', city: 'istanbul' },
  { name: 'winter', slug: 'hiver', code: 'YUL', city: 'montreal' },
  { name: 'stay', slug: 'sejour', code: 'DXB', city: 'dubai' },
  { name: 'city', slug: 'ville', code: 'CDG', city: 'paris' },
] as const;

export function CategoriesSection() {
  const choose = useChooseDestination();
  const t = useTranslations('home.categories');
  const cities = useTranslations('cities');

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading title={t('title')} text={t('text')} />
      <ul className="mt-8 grid grid-cols-3 gap-4 lg:grid-cols-6">
        {CATEGORIES.map(({ name, slug, code, city }, index) => (
          <li key={slug}>
            <Reveal delay={index * 0.08}>
              <button
                type="button"
                onClick={() => choose(code, cities(city))}
                className="group flex w-full flex-col items-center gap-2"
              >
                <Photo
                  src={`/photos/cat-${slug}.jpg`}
                  alt=""
                  sizes="160px"
                  className="aspect-square w-full max-w-36 rounded-full shadow-lg transition duration-300 group-hover:shadow-2xl motion-safe:group-hover:-translate-y-2"
                />
                <span className="font-bold text-foreground">{t(name)}</span>
                <span className="text-xs text-muted-foreground">{cities(city)}</span>
              </button>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
