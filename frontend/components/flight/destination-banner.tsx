import { pageLocale } from '@/lib/i18n/page-locale';
import { format } from 'date-fns';
import { enGB, fr } from 'date-fns/locale';
import { type FlightSlice, Locale } from '@sky-airlines/contracts';
import { AirlineLogo } from './airline-logo';
import { findDestination } from './find-destination';

const formatDay = (iso: string) =>
  format(new Date(iso), 'd MMM yyyy', { locale: pageLocale() === Locale.EN ? enGB : fr });

export function DestinationBanner({ slices }: Readonly<{ slices: FlightSlice[] }>) {
  const [outbound, inbound] = slices;
  if (!outbound) return null;
  const destination = findDestination(outbound.destination);

  return (
    <div className="relative flex h-44 items-end overflow-hidden rounded-xl bg-linear-to-br from-[#0b1b3a] to-slate-700 text-white sm:h-56">
      {/* A CSS background, not an <img>: a file that does not exist yet just leaves the gradient. */}
      {destination && (
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(/photos/dest-${destination.photo}.jpg)` }}
        />
      )}
      {!destination && (
        <AirlineLogo
          airline={outbound.segments[0].carrier}
          className="absolute top-4 right-4 size-20 rounded-2xl p-3 text-xl sm:size-28"
        />
      )}
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />
      <div className="relative p-5">
        <p className="text-3xl font-bold">{destination?.city ?? outbound.destinationName}</p>
        {destination && <p className="text-sm">{outbound.destinationName}</p>}
        <p className="text-sm">
          {formatDay(outbound.departingAt)}
          {inbound && ` – ${formatDay(inbound.departingAt)}`}
        </p>
      </div>
    </div>
  );
}
