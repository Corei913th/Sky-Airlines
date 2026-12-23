import type { FlightOffer } from '@sky-airlines/contracts';

/** `YYYY-MM-DD` of the last departure: the day the traveller's age is counted on. */
export const flightDateOf = ({ slices }: Pick<FlightOffer, 'slices'>) =>
  slices.at(-1)?.departingAt.slice(0, 10) ?? '';
