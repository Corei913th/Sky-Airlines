import Image from 'next/image';
import { DESTINATIONS } from '@/constants/destinations';

export function DestinationIdeas({
  originCode,
  onPick,
}: Readonly<{ originCode: string; onPick: (code: string, city: string) => void }>) {
  return (
    <section className="animate-in fade-in slide-in-from-bottom-2">
      <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
        Où partez-vous ?
      </h1>
      <p className="mt-1 text-muted-foreground">
        Choisissez une destination, ou saisissez la vôtre ci-dessus.
      </p>
      <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
        {DESTINATIONS.filter(({ code }) => code !== originCode).map(
          ({ code, slug, city, country }) => (
            <li key={code}>
              <button
                type="button"
                onClick={() => onPick(code, city)}
                className="group w-full cursor-pointer overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-xl active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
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
                  <span className="block font-bold text-card-foreground">{city}</span>
                  <span className="block text-sm text-muted-foreground">{country}</span>
                </span>
              </button>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
