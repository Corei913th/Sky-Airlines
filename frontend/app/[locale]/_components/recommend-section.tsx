import { useTranslations } from 'next-intl';
import { Parallax } from './parallax';
import { Photo } from './photo';
import { Reveal } from './reveal';

const COLLAGE = [
  {
    src: '/photos/hero-2.jpg',
    alt: 'pier',
    className: 'col-start-1 h-52 sm:h-64',
  },
  { src: '/photos/dest-istanbul.jpg', alt: 'istanbul', className: 'col-start-2 mt-6 h-52 sm:h-64' },
  {
    src: '/photos/cat-plage.jpg',
    alt: 'beach',
    className: 'col-span-2 mx-auto -mt-16 h-48 w-3/5',
  },
] as const;

const FACTS = [
  { value: 'FCFA · EUR', label: 'fees' },
  { value: '48 h · 3 h', label: 'reminders' },
  { value: 'PDF', label: 'ticket' },
] as const;

export function RecommendSection() {
  const t = useTranslations('home.recommend');
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
      <Parallax className="grid grid-cols-2 gap-3">
        {COLLAGE.map(({ src, alt, className }) => (
          <div key={src} className={`group relative ${className}`}>
            <Photo
              src={src}
              alt={t(alt)}
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="h-full rounded-3xl border-4 border-background shadow-xl"
            />
          </div>
        ))}
      </Parallax>
      <Reveal>
        <p className="font-bold text-primary">{t('eyebrow')}</p>
        <h2 className="font-heading mt-2 text-3xl font-bold text-foreground sm:text-4xl">
          {t('title')}
        </h2>
        <p className="mt-4 text-muted-foreground">{t('text')}</p>
        <dl className="mt-8 grid grid-cols-3 gap-3">
          {FACTS.map(({ value, label }) => (
            <div key={label} className="rounded-2xl border bg-card p-3 text-center shadow-sm">
              <dt className="font-heading text-base font-bold text-card-foreground sm:text-lg">
                {value}
              </dt>
              <dd className="text-sm text-muted-foreground">{t(label)}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}
