import type { FlightOffer } from '../../../flights/domain/flight-offer';
import { sameFlights } from '../same-flights';

const offer = (allowance: string) =>
  ({
    owner: { code: 'ZZ' },
    slices: [{ segments: [{ flightNumber: 'ZZ1', fareBasis: 'Y20', allowance }] }],
  }) as unknown as FlightOffer;

describe('sameFlights', () => {
  /**
   * What: two fares with one code, one of them without the checked bag.
   * Objective: the booking's own copy never loses a bag the customer was shown as included.
   */
  it('tells apart two fares that include different bags', () => {
    expect(sameFlights(offer('carry_on:1,checked:1'), offer('carry_on:1'))).toBe(false);
  });
});
