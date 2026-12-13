import { HeroMosaic } from './hero-mosaic';
import { HeroSearch } from './hero-search';
import { PaperPlane } from './paper-plane';

const ENTRANCE = 'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4';

export function HeroSection() {
  return (
    <section className="mx-auto grid max-w-7xl gap-x-12 gap-y-10 overflow-x-clip px-4 pt-6 pb-12 sm:px-6 lg:grid-cols-2 lg:gap-y-0 lg:px-8">
      <div className={`${ENTRANCE} self-center duration-700`}>
        <h1 className="font-heading text-4xl leading-tight font-bold text-foreground sm:text-5xl lg:text-6xl">
          Réservez vos vols en{' '}
          <span className="relative inline-block text-primary">
            toute confiance
            <svg
              className="absolute -bottom-2 left-0 h-3 w-full text-amber-500"
              viewBox="0 0 300 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 8C80 3 160 2 240 6C260 7 280 8 298 7"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground lg:text-xl">
          Comparez les offres de vols, avec des prix en FCFA et frais de service inclus.
        </p>
        <PaperPlane className="mt-2 ml-auto hidden w-32 lg:block" />
      </div>

      <div className="relative z-10 lg:col-span-2 lg:row-start-2 lg:-mt-8">
        <HeroSearch />
      </div>

      <div className={`${ENTRANCE} duration-1000 lg:col-start-2 lg:row-start-1`}>
        <HeroMosaic />
      </div>
    </section>
  );
}
