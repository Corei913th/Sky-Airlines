import { Parallax } from './parallax';
import { Photo } from './photo';
import { Reveal } from './reveal';

const COLLAGE = [
  {
    src: '/photos/hero-2.jpg',
    alt: 'Un ponton sur un lagon',
    className: 'col-start-1 h-52 sm:h-64',
  },
  { src: '/photos/dest-istanbul.jpg', alt: 'Istanbul', className: 'col-start-2 mt-6 h-52 sm:h-64' },
  {
    src: '/photos/cat-plage.jpg',
    alt: 'Une plage',
    className: 'col-span-2 mx-auto -mt-16 h-48 w-3/5',
  },
] as const;

const FACTS = [
  { value: 'FCFA · EUR', label: 'Prix frais inclus' },
  { value: '48 h · 3 h', label: 'Rappels avant le départ' },
  { value: 'PDF', label: 'Billet électronique' },
] as const;

export function RecommendSection() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
      <Parallax className="grid grid-cols-2 gap-3">
        {COLLAGE.map(({ src, alt, className }) => (
          <div key={src} className={`group relative ${className}`}>
            <Photo
              src={src}
              alt={alt}
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="h-full rounded-3xl border-4 border-background shadow-xl"
            />
          </div>
        ))}
      </Parallax>
      <Reveal>
        <p className="font-bold text-primary">Notre sélection</p>
        <h2 className="font-heading mt-2 text-3xl font-bold text-foreground sm:text-4xl">
          Nous recommandons de partir là où l’envie vous mène
        </h2>
        <p className="mt-4 text-muted-foreground">
          La mer au bout d’un ponton, les deux rives d’Istanbul ou quelques jours de soleil :
          choisissez, nous cherchons les vols.
        </p>
        <dl className="mt-8 grid grid-cols-3 gap-3">
          {FACTS.map(({ value, label }) => (
            <div key={label} className="rounded-2xl border bg-card p-3 text-center shadow-sm">
              <dt className="font-heading text-base font-bold text-card-foreground sm:text-lg">
                {value}
              </dt>
              <dd className="text-sm text-muted-foreground">{label}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}
