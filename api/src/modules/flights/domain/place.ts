export interface Place {
  type: 'airport' | 'city';
  iataCode: string;
  name: string;
  cityName: string | null;
  countryCode: string;
}
