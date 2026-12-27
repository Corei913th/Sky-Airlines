import { placesSchema, searchSchema } from '../dto/flight.schema';

const inDays = (days: number) =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

describe('searchSchema', () => {
  const valid = { origin: 'lhr', destination: 'jfk', departureDate: inDays(30) };
  const issues = (input: object) => {
    const result = searchSchema.safeParse({ ...valid, ...input });
    return result.success ? [] : result.error.issues.map((i) => i.path.join('.'));
  };

  it('fills the defaults and upper-cases the IATA codes', () => {
    expect(searchSchema.parse(valid)).toMatchObject({
      origin: 'LHR',
      destination: 'JFK',
      adults: 1,
      childAges: [],
      cabinClass: 'economy',
    });
  });

  it('accepts a round trip with children and a connection limit', () => {
    expect(
      issues({ returnDate: inDays(40), adults: 2, childAges: [1, 9], maxConnections: 0 }),
    ).toEqual([]);
  });

  it.each([
    ['a city that is not a 3-letter code', { origin: 'LONDON' }, 'origin'],
    ['the same origin and destination', { destination: 'LHR' }, 'destination'],
    ['a date in the past', { departureDate: inDays(-5) }, 'departureDate'],
    ['a malformed date', { departureDate: '01/06/2030' }, 'departureDate'],
    ['a return before the departure', { returnDate: inDays(10) }, 'returnDate'],
    ['no adult', { adults: 0 }, 'adults'],
    ['more than 9 adults', { adults: 10 }, 'adults'],
    ['an unknown cabin', { cabinClass: 'lounge' }, 'cabinClass'],
    ['too many connections', { maxConnections: 3 }, 'maxConnections'],
    ['an adult age among the children', { childAges: [18] }, 'childAges.0'],
    ['two infants for one adult', { adults: 1, childAges: [0, 1] }, 'childAges'],
    ['more than 9 travellers in all', { adults: 5, childAges: [5, 5, 5, 5, 5] }, 'childAges'],
  ])('rejects %s', (_name, input, path) => {
    expect(issues(input)).toContain(path);
  });
});

describe('placesSchema', () => {
  it('trims the query and requires 2 characters', () => {
    expect(placesSchema.parse({ query: '  par ' })).toEqual({ query: 'par' });
    expect(placesSchema.safeParse({ query: ' p ' }).success).toBe(false);
  });
});
