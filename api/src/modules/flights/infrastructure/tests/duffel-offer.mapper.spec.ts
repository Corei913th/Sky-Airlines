import { toFlightOffer, toOfferDetail } from '../duffel/duffel-offer.mapper';

const airline = (code: string, name: string) => ({ iata_code: code, name });
const airport = (code: string, name: string) => ({ iata_code: code, name });

const segment = (duration: string | null) => ({
  id: 'seg_1',
  origin: airport('LHR', 'Heathrow'),
  destination: airport('JFK', 'John F. Kennedy'),
  departing_at: '2030-06-01T10:05:00',
  arriving_at: '2030-06-01T13:10:00',
  marketing_carrier: airline('BA', 'British Airways'),
  marketing_carrier_flight_number: '117',
  operating_carrier: airline('AA', 'American Airlines'),
  aircraft: { name: 'Boeing 777-300ER' },
  passengers: [{ cabin_class: 'business' }],
  duration,
});

const duffelOffer = (segmentDuration: string | null, sliceDuration: string | null) =>
  ({
    id: 'off_1',
    owner: airline('BA', 'British Airways'),
    expires_at: '2030-05-01T10:00:00Z',
    total_amount: '412.50',
    total_currency: 'GBP',
    base_amount: '350.00',
    base_currency: 'GBP',
    tax_amount: '62.50',
    tax_currency: 'GBP',
    passenger_identity_documents_required: false,
    passengers: [
      { id: 'pas_1', type: 'adult', age: null },
      { id: 'pas_2', type: 'child', age: 8 },
    ],
    slices: [
      {
        origin: airport('LHR', 'Heathrow'),
        destination: airport('JFK', 'John F. Kennedy'),
        duration: sliceDuration,
        segments: [segment(segmentDuration)],
      },
    ],
  }) as unknown as Parameters<typeof toFlightOffer>[0];

describe('toFlightOffer', () => {
  it('keeps the supplier price as a string, with its currency', () => {
    expect(toFlightOffer(duffelOffer('PT8H', 'PT8H')).supplierTotal).toEqual({
      amount: '412.50',
      currency: 'GBP',
    });
  });

  it('maps slices and segments', () => {
    const [slice] = toFlightOffer(duffelOffer('PT8H5M', 'PT8H5M')).slices;

    expect(slice).toMatchObject({
      origin: 'LHR',
      originName: 'Heathrow',
      destination: 'JFK',
      destinationName: 'John F. Kennedy',
      departingAt: '2030-06-01T10:05:00',
      arrivingAt: '2030-06-01T13:10:00',
      durationMinutes: 485,
    });
    expect(slice.segments[0]).toMatchObject({
      id: 'seg_1',
      flightNumber: 'BA117',
      carrier: { code: 'BA', name: 'British Airways' },
      operatedBy: { code: 'AA', name: 'American Airlines' },
      aircraft: 'Boeing 777-300ER',
      cabinClass: 'business',
      durationMinutes: 485,
    });
  });

  it('keeps each airline logo, `null` when the supplier has none', () => {
    const offer = duffelOffer('PT8H', 'PT8H');
    offer.owner.logo_symbol_url = 'https://assets.duffel.com/BA.svg';
    offer.slices[0].segments[0].marketing_carrier.logo_symbol_url = null;

    const { owner, slices } = toFlightOffer(offer);

    expect(owner.logoUrl).toBe('https://assets.duffel.com/BA.svg');
    expect(slices[0].segments[0].carrier.logoUrl).toBeNull();
  });

  it.each([
    ['PT2H26M', 146],
    ['PT45M', 45],
    ['P1DT3H', 1620],
    [null, 0],
    ['garbage', 0],
  ])('reads the ISO duration %s as %i minutes', (iso, minutes) => {
    expect(toFlightOffer(duffelOffer(iso, iso)).slices[0].durationMinutes).toBe(minutes);
  });
});

describe('toOfferDetail', () => {
  const detail = toOfferDetail(duffelOffer('PT8H', 'PT8H'));

  it('adds the price breakdown', () => {
    expect(detail.base).toEqual({ amount: '350.00', currency: 'GBP' });
    expect(detail.tax).toEqual({ amount: '62.50', currency: 'GBP' });
    expect(detail.supplierTotal).toEqual({ amount: '412.50', currency: 'GBP' });
  });

  it('lists the passenger slots the order will fill', () => {
    expect(detail.passengers).toEqual([
      { id: 'pas_1', type: 'adult', age: null },
      { id: 'pas_2', type: 'child', age: 8 },
    ]);
  });

  it('tells whether identity documents are required', () => {
    expect(detail.identityDocumentsRequired).toBe(false);
  });
});
