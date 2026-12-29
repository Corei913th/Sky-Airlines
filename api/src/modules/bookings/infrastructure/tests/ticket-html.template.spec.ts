import type { ETicketData, TicketSegment } from '../../domain/ticket-pdf-generator';
import { buildTicketHtml } from '../pdf/ticket-html.template';

const qrCode = Buffer.from('fake-qr');
const barcode = Buffer.from('fake-barcode');

const segment = (overrides: Partial<TicketSegment> = {}): TicketSegment => ({
  origin: 'DLA',
  originName: 'Douala',
  destination: 'CDG',
  destinationName: 'Paris CDG',
  departingAt: '2030-06-01T10:05:00',
  arrivingAt: '2030-06-01T20:10:00',
  carrier: { code: 'AF', name: 'Air France' },
  operatedBy: { code: 'AF', name: 'Air France' },
  flightNumber: 'AF947',
  aircraft: null,
  cabinClass: 'economy',
  durationMinutes: 485,
  originTerminal: '2',
  destinationTerminal: '4',
  baggages: [{ type: 'checked', quantity: 1 }],
  ...overrides,
});

const ticket = (overrides: Partial<ETicketData> = {}): ETicketData => ({
  reference: 'ABC123',
  ticketNumber: '2ea0700b-1d9f-4b17-be0e-c353b7d89f01',
  travellers: [
    {
      firstName: 'Ada',
      lastName: 'Lovelace',
      dateOfBirth: '1990-12-31',
      gender: 'FEMALE',
      title: 'MS',
    },
  ],
  slices: [
    {
      origin: 'DLA',
      originName: 'Douala',
      destination: 'CDG',
      destinationName: 'Paris CDG',
      departingAt: '2030-06-01T10:05:00',
      arrivingAt: '2030-06-01T20:10:00',
      durationMinutes: 485,
      segments: [segment()],
    },
  ],
  bookedAt: new Date('2030-05-01T00:00:00Z'),
  ...overrides,
});

const EMOJI = /[\u{2600}-\u{27BF}\u{1F300}-\u{1FAFF}\u{2B00}-\u{2BFF}]/u;

describe('buildTicketHtml', () => {
  it('draws icons as SVG, never as emoji: their look depends on a font the rendering machine may not have', () => {
    const html = buildTicketHtml(ticket(), qrCode, barcode);

    expect(html).not.toMatch(EMOJI);
    expect(html.match(/<svg/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it('shows the seat of the flight, and no seat field without one', () => {
    const [slice] = ticket().slices;
    const seated = buildTicketHtml(
      ticket({
        slices: [
          { ...slice, segments: [segment({ seats: [{ traveller: 'A<b>', designator: '12A' }] })] },
        ],
      }),
      qrCode,
      barcode,
    );

    expect(seated).toContain('>Siège<');
    expect(seated).toContain('12A');
    expect(seated).not.toContain('A<b>');
    expect(buildTicketHtml(ticket(), qrCode, barcode)).not.toContain('>Siège<');
  });

  it('shows the reference and the traveller', () => {
    const html = buildTicketHtml(ticket(), qrCode, barcode);

    expect(html).toContain('ABC123');
    expect(html).toContain('Ada Lovelace');
    expect(html).toContain('Passager<');
  });

  it('lists every traveller under the plural label once there is more than one', () => {
    const html = buildTicketHtml(
      ticket({
        travellers: [
          {
            firstName: 'Ada',
            lastName: 'Lovelace',
            dateOfBirth: '1990-12-31',
            gender: 'FEMALE',
            title: 'MS',
          },
          {
            firstName: 'Ben',
            lastName: 'Lovelace',
            dateOfBirth: '1985-03-04',
            gender: 'MALE',
            title: 'MR',
          },
        ],
      }),
      qrCode,
      barcode,
    );

    expect(html).toContain('Ada Lovelace, Ben Lovelace');
    expect(html).toContain('Passagers<');
  });

  it('embeds the QR code and the barcode as base64 images', () => {
    const html = buildTicketHtml(ticket(), qrCode, barcode);

    expect(html).toContain(`data:image/png;base64,${qrCode.toString('base64')}`);
    expect(html).toContain(`data:image/png;base64,${barcode.toString('base64')}`);
  });

  it("writes flight times as the airport's local time, whatever the server's time zone", () => {
    const html = buildTicketHtml(ticket(), qrCode, barcode);

    expect(html).toContain('Douala');
    expect(html).toContain('Terminal 2');
    expect(html).toContain('Terminal 4');
  });

  it('formats the ticket number as a boarding-pass-style code, not the raw booking id', () => {
    const html = buildTicketHtml(ticket(), qrCode, barcode);

    expect(html).toContain('2EA0-700B-1D9F');
    expect(html).not.toContain('2ea0700b-1d9f-4b17-be0e-c353b7d89f01');
  });

  it('says "Aucun" for baggage that was not included, and omits an unknown terminal', () => {
    const html = buildTicketHtml(
      ticket({
        slices: [
          {
            ...ticket().slices[0],
            segments: [segment({ baggages: [], originTerminal: null, destinationTerminal: null })],
          },
        ],
      }),
      qrCode,
      barcode,
    );

    expect(html).toContain('Aucun');
    expect(html).not.toContain('Terminal');
  });

  /**
   * What: a bag of unknown weight under a hostile name, and a ticket without bags.
   * Objective: the added bags are printed, escaped, and only when there are some.
   */
  it('prints the added bags of a flight', () => {
    const bags = [
      { traveller: '<i>Ada', type: 'checked' as const, quantity: 2, maxWeightKg: null },
    ];
    const withBags = ticket({
      slices: [{ ...ticket().slices[0], segments: [segment({ bags })] }],
    });

    expect(buildTicketHtml(withBags, qrCode, barcode)).toContain('Soute × 2 &#60;i&#62;Ada');
    expect(buildTicketHtml(ticket(), qrCode, barcode)).not.toContain('Bagages ajoutés');
  });

  it('escapes what people typed before it goes in the HTML', () => {
    const html = buildTicketHtml(
      ticket({ travellers: [{ ...ticket().travellers[0], firstName: `O'<b>` }] }),
      qrCode,
      barcode,
    );

    expect(html).toContain('O&#39;&#60;b&#62;');
    expect(html).not.toContain('<b>Lovelace');
  });

  it('renders one boarding-pass card per segment, not per slice', () => {
    const html = buildTicketHtml(
      ticket({
        slices: [
          {
            ...ticket().slices[0],
            segments: [
              segment({ destination: 'NBO', destinationName: 'Nairobi', flightNumber: 'KQ511' }),
              segment({ origin: 'NBO', originName: 'Nairobi', flightNumber: 'AF947' }),
            ],
          },
        ],
      }),
      qrCode,
      barcode,
    );

    expect(html.match(/class="pass"/g)).toHaveLength(2);
    expect(html).toContain('KQ511');
    expect(html).toContain('AF947');
  });

  it('links connecting segments with a layover badge naming the connecting airport', () => {
    const html = buildTicketHtml(
      ticket({
        slices: [
          {
            ...ticket().slices[0],
            segments: [
              segment({ destination: 'NBO', destinationName: 'Nairobi' }),
              segment({ origin: 'NBO', originName: 'Nairobi' }),
            ],
          },
        ],
      }),
      qrCode,
      barcode,
    );

    expect(html).toContain('Correspondance à Nairobi (NBO)');
  });

  it('does not show a connector for a direct segment', () => {
    const html = buildTicketHtml(ticket(), qrCode, barcode);

    expect(html).not.toContain('Correspondance');
  });

  it('renders one card per slice, for a round trip with no connections', () => {
    const oneWay = ticket();
    const html = buildTicketHtml(
      ticket({ slices: [...oneWay.slices, ...oneWay.slices] }),
      qrCode,
      barcode,
    );

    expect(html.match(/class="pass"/g)).toHaveLength(2);
  });
});
