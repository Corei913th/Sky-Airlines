'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import type { AirportValue } from '@/components/airport-combobox';

type Value = readonly [AirportValue, (next: AirportValue) => void];

const SearchDestinationContext = createContext<Value | null>(null);

// Shared by the hero search and the destination cards, so a card can fill the search in place.
export function SearchDestinationProvider({ children }: Readonly<{ children: ReactNode }>) {
  const value = useState<AirportValue>({ code: '', label: '' });

  return (
    <SearchDestinationContext.Provider value={value}>{children}</SearchDestinationContext.Provider>
  );
}

export function useSearchDestination() {
  const value = useContext(SearchDestinationContext);
  if (!value) throw new Error('SearchDestinationProvider is missing');
  return value;
}
