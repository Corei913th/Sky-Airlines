import type { ReactNode } from 'react';
import { CabinElementType, type Cabin, type Seat } from '@sky-airlines/contracts';
import { FeatureCell } from './feature-cell';

type CabinPlanProps = Readonly<{
  cabins: Cabin[];
  label: string;
  renderSeat: (seat: Seat) => ReactNode;
}>;

export function CabinPlan({ cabins, label, renderSeat }: CabinPlanProps) {
  return (
    // Focusable so that the keyboard can scroll the plane.
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="max-h-[28rem] overflow-auto rounded-lg border bg-muted/30 p-3 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="mx-auto w-max space-y-6">
        {cabins.map((cabin, c) => (
          <ul key={c} className="space-y-1">
            {cabin.rows.map((row, r) => (
              <li key={r} className="flex justify-center gap-6">
                {row.sections.map((section, s) => (
                  <div key={s} className="flex gap-1">
                    {section.map((element, e) =>
                      element.type === CabinElementType.SEAT ? (
                        <div key={e}>{renderSeat(element)}</div>
                      ) : (
                        <FeatureCell key={e} type={element.type} />
                      ),
                    )}
                  </div>
                ))}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
