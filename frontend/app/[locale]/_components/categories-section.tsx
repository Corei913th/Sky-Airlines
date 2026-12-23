'use client';

import { Photo } from './photo';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';
import { useChooseDestination } from './use-choose-destination';

const CATEGORIES = [
  { name: 'Plage', slug: 'plage', code: 'ZNZ', city: 'Zanzibar' },
  { name: 'Aventure', slug: 'aventure', code: 'NBO', city: 'Nairobi' },
  { name: 'Culture', slug: 'culture', code: 'IST', city: 'Istanbul' },
  { name: 'Hiver', slug: 'hiver', code: 'YUL', city: 'Montréal' },
  { name: 'Séjour', slug: 'sejour', code: 'DXB', city: 'Dubaï' },
  { name: 'Ville', slug: 'ville', code: 'CDG', city: 'Paris' },
] as const;

export function CategoriesSection() {
  const choose = useChooseDestination();

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading title="Catégories" text="Une envie d’évasion ? Partez de là." />
      <ul className="mt-8 grid grid-cols-3 gap-4 lg:grid-cols-6">
        {CATEGORIES.map(({ name, slug, code, city }, index) => (
          <li key={slug}>
            <Reveal delay={index * 0.08}>
              <button
                type="button"
                onClick={() => choose(code, city)}
                className="group flex w-full flex-col items-center gap-2"
              >
                <Photo
                  src={`/photos/cat-${slug}.jpg`}
                  alt=""
                  sizes="160px"
                  className="aspect-square w-full max-w-36 rounded-full shadow-lg transition duration-300 group-hover:shadow-2xl motion-safe:group-hover:-translate-y-2"
                />
                <span className="font-bold text-foreground">{name}</span>
                <span className="text-xs text-muted-foreground">{city}</span>
              </button>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
