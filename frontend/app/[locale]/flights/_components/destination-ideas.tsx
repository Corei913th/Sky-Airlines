import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { DESTINATIONS } from '@/constants/destinations';

export function DestinationIdeas({
  originCode,
  onPick,
}: Readonly<{ originCode: string; onPick: (code: string, city: string) => void }>) {
  const t = useTranslations('flights.ideas');
  const cities = useTranslations('cities');
  const countries = useTranslations('countries');
  return (
    <section className="animate-in fade-in slide-in-from-bottom-2">
      <h2 className="font-heading text-2xl font-bold text-foreground">{t('title')}</h2>
      <p className="mt-1 text-muted-foreground">{t('text')}</p>
      <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
        {DESTINATIONS.filter(({ code }) => code !== originCode).map(({ code, slug }) => (
          <li key={code}>
            <button
              type="button"
              onClick={() => onPick(code, cities(slug))}
              className="group w-full cursor-pointer overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-xl active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <span className="relative block aspect-4/3 overflow-hidden bg-muted">
                <Image
                  src={`/photos/dest-${slug}.jpg`}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 20vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </span>
              <span className="block p-3">
                <span className="block font-bold text-card-foreground">{cities(slug)}</span>
                <span className="block text-sm text-muted-foreground">{countries(slug)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
