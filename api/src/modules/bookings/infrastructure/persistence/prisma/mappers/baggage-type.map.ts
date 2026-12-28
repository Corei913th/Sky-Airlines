import type { BaggageType as PrismaBaggageType } from '@prisma/client';
import { BaggageType } from '@sky-airlines/contracts';

export const BAGGAGE_FROM_DB: Record<PrismaBaggageType, BaggageType> = {
  CHECKED: BaggageType.CHECKED,
  CABIN: BaggageType.CARRY_ON,
  OTHER: BaggageType.CHECKED,
};

export const BAGGAGE_TO_DB: Record<BaggageType, PrismaBaggageType> = {
  [BaggageType.CHECKED]: 'CHECKED',
  [BaggageType.CARRY_ON]: 'CABIN',
};
