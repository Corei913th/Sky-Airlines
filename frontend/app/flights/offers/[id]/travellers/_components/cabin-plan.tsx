import type { Cabin } from '@sky-airlines/contracts';
import { CabinCell } from './cabin-cell';

type CabinPlanProps = Readonly<{ cabins: Cabin[]; label: string }>;

export function CabinPlan({ cabins, label }: CabinPlanProps) {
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
                    {section.map((element, e) => (
                      <CabinCell key={e} element={element} />
                    ))}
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
