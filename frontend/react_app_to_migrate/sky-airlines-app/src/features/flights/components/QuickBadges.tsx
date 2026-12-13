import { useMemo } from "react";
import { FlightOffer } from "../types/flight.type";

function parseIsoDurationToMinutes(iso: string): number {
  // Very small ISO8601 duration parser for PTxxHxxM
  const m = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?$/);
  if (!m) return 0;
  const h = Number(m[1] || 0);
  const min = Number(m[2] || 0);
  return h * 60 + min;
}

type Props = {
  offers: FlightOffer[];
};

export default function QuickBadges({ offers }: Props) {
  const stats = useMemo(() => {
    if (!offers.length) return null;
    const byPrice = [...offers].sort(
      (a, b) => Number(a.price.total) - Number(b.price.total)
    );
    const cheapest = byPrice[0];

    const byDuration = [...offers].sort(
      (a, b) =>
        parseIsoDurationToMinutes(a.itineraries[0].duration) -
        parseIsoDurationToMinutes(b.itineraries[0].duration)
    );
    const fastest = byDuration[0];

    const best = byPrice[0]; // placeholder if you need a composite score later

    return {
      best: {
        price: Number(best.price.total).toFixed(0),
        duration:
          byDuration.find((o) => o.id === best.id)?.itineraries[0].duration ||
          best.itineraries[0].duration,
      },
      cheapest: {
        price: Number(cheapest.price.total).toFixed(0),
        duration: cheapest.itineraries[0].duration,
      },
      fastest: {
        price: Number(fastest.price.total).toFixed(0),
        duration: fastest.itineraries[0].duration,
      },
    };
  }, [offers]);

  if (!stats) return null;

  return (
    <div className="flex gap-3 pb-4 border-b border-gray-200">
      <BadgeCard
        title="Le meilleur"
        price={stats.best.price}
        duration={stats.best.duration}
        highlighted
      />
      <BadgeCard
        title="Le moins cher"
        price={stats.cheapest.price}
        duration={stats.cheapest.duration}
      />
      <BadgeCard
        title="Le plus rapide"
        price={stats.fastest.price}
        duration={stats.fastest.duration}
      />
    </div>
  );
}

function BadgeCard({
  title,
  price,
  duration,
  highlighted = false,
  currency = "XAF",
}: {
  title: string;
  price: string | number;
  duration: string;
  highlighted?: boolean;
  currency?: string;
}) {
  return (
    <button
      className={`${
        highlighted
          ? "bg-blue-900 text-white"
          : "bg-white border-2 border-gray-200"
      } px-4 py-2 rounded-lg text-sm font-medium hover:border-blue-300 transition-colors`}
    >
      {title}
      <br />
      <span className="text-lg">
        {price} {currency}
      </span>
      <br />
      <span
        className={`${highlighted ? "text-blue-200" : "text-gray-500"} text-xs`}
      >
        {duration.replace("PT", "").toLowerCase()}
      </span>
    </button>
  );
}
