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
