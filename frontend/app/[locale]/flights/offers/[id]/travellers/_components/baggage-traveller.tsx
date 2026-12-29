import type { BaggageOption, FlightSegment, IncludedBaggage } from '@sky-airlines/contracts';
import { quantityOf, withQuantity, type BagChoice } from '../_lib/baggage-choice';
import { routeOf } from '../_lib/route-of';
import { BaggageOptionRow } from './baggage-option-row';
import { IncludedBags } from './included-bags';

type BaggageTravellerProps = Readonly<{
  passenger: { number: number; name: string };
  segments: FlightSegment[];
  included: IncludedBaggage[];
  options: BaggageOption[];
  chosen: BagChoice[];
  onChange: (chosen: BagChoice[]) => void;
}>;

export function BaggageTraveller(props: BaggageTravellerProps) {
  const { passenger, segments, included, options, chosen, onChange } = props;
  // Empty when the option covers the whole trip: there is nothing to specify then.
  const partialRoute = ({ segmentIds }: BaggageOption) => {
    const covered = segments.filter(({ id }) => id && segmentIds.includes(id));
    return covered.length < segments.length ? covered.map(routeOf).join(', ') : '';
  };

  return (
    <li className="space-y-3 rounded-lg border p-3 sm:p-4">
      <h3 className="font-semibold break-words">
        {passenger.number}. {passenger.name}
      </h3>
      <IncludedBags segments={segments} included={included} />
      {options.length > 0 && (
        <ul className="divide-y border-t">
          {options.map((option) => (
            <BaggageOptionRow
              key={option.serviceId}
              option={option}
              route={partialRoute(option)}
              traveller={passenger.name}
              quantity={quantityOf(chosen, option.serviceId)}
              onChange={(next) => onChange(withQuantity(chosen, option.serviceId, next))}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
