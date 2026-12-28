import { bookingToConfirm } from '../../application/tests/booking-to-confirm.fixture';
import { buildBookingConfirmationMail } from '../listeners/booking-confirmation-mail';

describe('buildBookingConfirmationMail', () => {
  const mail = buildBookingConfirmationMail(bookingToConfirm, 'ABC123');

  it('puts the booking reference in the subject', () => {
    expect(mail.subject).toContain('ABC123');
  });

  it('describes the flight, the travellers and the price in French', () => {
    expect(mail.text).toContain('Vol : Douala (DLA) → Paris CDG (CDG)');
    expect(mail.text).toContain('Air France AF947 : DLA → CDG');
    expect(mail.text).toContain('Ada Lovelace');
    expect(mail.text).toMatch(/72\D156\D+FCFA/);
  });

  it("writes flight times as the airport's local time, whatever the server's time zone", () => {
    expect(mail.text).toContain('samedi 1 juin 2030 à 10:05');
  });

  /**
   * What: a booking with a checked bag on its flight.
   * Objective: the traveller can read whose bag it is, how heavy and how many.
   */
  it('lists the added bags of each flight', () => {
    const [slice] = bookingToConfirm.slices;
    const bags = [
      { traveller: 'Ada Lovelace', type: 'checked' as const, quantity: 1, maxWeightKg: 23 },
    ];
    const { text } = buildBookingConfirmationMail(
      {
        ...bookingToConfirm,
        slices: [{ ...slice, segments: [{ ...slice.segments[0], bags }] }],
      },
      'ABC123',
    );

    expect(text).toContain('Bagage en soute 23 kg × 1 (Ada Lovelace)');
  });

  it('escapes what people typed before it goes in the HTML', () => {
    const html = buildBookingConfirmationMail(
      {
        ...bookingToConfirm,
        travellers: [{ ...bookingToConfirm.travellers[0], firstName: `O'<b>` }],
      },
      'ABC123',
    ).html;

    expect(html).toContain('O&#39;&#60;b&#62;');
    expect(html).not.toContain('<b>');
  });
});
