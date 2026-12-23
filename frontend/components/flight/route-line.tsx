import { Plane } from 'lucide-react';

export function RouteLine({ stops }: Readonly<{ stops: string[] }>) {
  return (
    <div className="flex min-w-0 items-start gap-1">
      <div className="relative flex min-h-6 min-w-0 flex-1 justify-evenly">
        <span className="absolute inset-x-0 top-1 h-px bg-border" />
        {stops.map((code, index) => (
          <span key={`${code}-${index}`} className="relative flex flex-col items-center">
            <span className="size-2.5 rounded-full border-2 border-amber-500 bg-card" />
            <span>{code}</span>
          </span>
        ))}
      </div>
      <Plane aria-hidden className="-mt-0.5 size-3.5 shrink-0 rotate-45" />
    </div>
  );
}
