'use client';

import { useState } from 'react';
import { searchSchema, type SearchFlightsDto } from '@sky-airlines/contracts';
import type { AirportValue } from '@/components/airport-combobox';
import type { PassengerSelection } from '@/components/passenger-selector';
import { toAirportValue } from '@/lib/airport-search';

export const TripType = { ONE_WAY: 'oneway', ROUND_TRIP: 'roundtrip' } as const;
export type TripType = (typeof TripType)[keyof typeof TripType];

export function useSearchFields(initial: Partial<SearchFlightsDto>) {
  const [origin, setOrigin] = useState<AirportValue>(toAirportValue(initial.origin ?? ''));
  const [destination, setDestination] = useState<AirportValue>(
    toAirportValue(initial.destination ?? ''),
  );
  const [departureDate, setDepartureDate] = useState<string | undefined>(initial.departureDate);
  const [returnDate, setReturnDate] = useState<string | undefined>(initial.returnDate);
  const [tripType, setTripType] = useState<TripType>(
    initial.returnDate ? TripType.ROUND_TRIP : TripType.ONE_WAY,
  );
  const [passengers, setPassengers] = useState<PassengerSelection>({
    adults: initial.adults ?? 1,
    childAges: initial.childAges ?? [],
    cabinClass: initial.cabinClass ?? 'economy',
  });

  function swap() {
    setOrigin(destination);
    setDestination(origin);
  }

  function changeTripType(next: TripType) {
    setTripType(next);
    if (next === TripType.ONE_WAY) setReturnDate(undefined);
  }

  function parse() {
    return searchSchema.safeParse({
      origin: origin.code,
      destination: destination.code,
      departureDate,
      returnDate: tripType === TripType.ROUND_TRIP ? returnDate : undefined,
      ...passengers,
    });
  }

  return {
    origin,
    setOrigin,
    destination,
    setDestination,
    departureDate,
    setDepartureDate,
    returnDate,
    setReturnDate,
    tripType,
    changeTripType,
    passengers,
    setPassengers,
    swap,
    parse,
  };
}
