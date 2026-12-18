const DESTINATIONS = [
  { city: 'Paris', photo: 'paris', codes: ['PAR', 'CDG', 'ORY', 'BVA'] },
  { city: 'Dubaï', photo: 'dubai', codes: ['DXB', 'DWC'] },
  { city: 'Istanbul', photo: 'istanbul', codes: ['IST', 'SAW'] },
  { city: 'Yaoundé', photo: 'yaounde', codes: ['YAO', 'NSI'] },
  { city: 'Abidjan', photo: 'abidjan', codes: ['ABJ'] },
  { city: 'Dakar', photo: 'dakar', codes: ['DKR', 'DSS'] },
  { city: 'Casablanca', photo: 'casablanca', codes: ['CMN'] },
  { city: 'Bruxelles', photo: 'bruxelles', codes: ['BRU', 'CRL'] },
];

export function findDestination(iataCode: string) {
  return DESTINATIONS.find(({ codes }) => codes.includes(iataCode));
}
