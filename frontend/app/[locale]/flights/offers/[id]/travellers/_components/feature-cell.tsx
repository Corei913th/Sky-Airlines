import type { CabinFeature } from '@sky-airlines/contracts';
import { Coffee, Toilet } from 'lucide-react';

const FEATURE_ICONS: Partial<Record<CabinFeature['type'], typeof Coffee>> = {
  lavatory: Toilet,
  galley: Coffee,
};

export function FeatureCell({ type }: Readonly<{ type: CabinFeature['type'] }>) {
  const Icon = FEATURE_ICONS[type];
  return (
    <span aria-hidden className="flex size-11 items-center justify-center text-muted-foreground">
      {Icon && <Icon className="size-4" />}
    </span>
  );
}
