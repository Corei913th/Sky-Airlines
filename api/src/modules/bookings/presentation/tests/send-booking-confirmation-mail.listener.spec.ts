import type { LoggerService } from '@/infrastructure/logger/logger';
import type { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import { bookingToConfirm } from '../../application/tests/booking-to-confirm.fixture';
import { BookingConfirmed } from '../../domain/events/booking-confirmed.event';
import { SendBookingConfirmationMailListener } from '../listeners/send-booking-confirmation-mail.listener';

const pdf = Buffer.from('%PDF-1.4 fake');

describe('SendBookingConfirmationMailListener', () => {
  const mail = { sendMail: jest.fn() };
  const ticketPdfGenerator = { generate: jest.fn() };
  const storage = { store: jest.fn(), retrieve: jest.fn() };
  const logger = { error: jest.fn() };
  const listener = new SendBookingConfirmationMailListener(
    mail as unknown as AbstractMailService,
    ticketPdfGenerator,
    storage,
    logger as unknown as LoggerService,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    ticketPdfGenerator.generate.mockResolvedValue(pdf);
  });

  it('mails the e-ticket as a PDF attachment named after the reference', async () => {
    await listener.handle(new BookingConfirmed(bookingToConfirm, 'ABC123', []));

    expect(mail.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: bookingToConfirm.contact.email,
        attachments: [
          { filename: 'billet-ABC123.pdf', content: pdf, contentType: 'application/pdf' },
        ],
      }),
    );
  });

  it('stores the generated PDF under the booking id, after the mail is sent', async () => {
    await listener.handle(new BookingConfirmed(bookingToConfirm, 'ABC123', []));

    expect(storage.store).toHaveBeenCalledWith(`tickets/${bookingToConfirm.id}.pdf`, pdf);
    expect(mail.sendMail.mock.invocationCallOrder[0]).toBeLessThan(
      storage.store.mock.invocationCallOrder[0],
    );
  });

  it('still sends the mail when storing the PDF fails', async () => {
    storage.store.mockRejectedValue(new Error('disk full'));

    await listener.handle(new BookingConfirmed(bookingToConfirm, 'ABC123', []));

    expect(mail.sendMail).toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalled();
  });

  /**
   * What: the browser that renders the PDF is missing or crashes.
   * Objective: the traveller still receives the confirmation, and no broken file is stored.
   */
  it('mails the confirmation without attachment when the PDF cannot be rendered', async () => {
    ticketPdfGenerator.generate.mockRejectedValue(new Error('Could not find Chrome'));

    await listener.handle(new BookingConfirmed(bookingToConfirm, 'ABC123', []));

    expect(mail.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: bookingToConfirm.contact.email, attachments: undefined }),
    );
    expect(storage.store).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it('builds the ticket from the booking, with the order id standing in for a ticket number', async () => {
    await listener.handle(new BookingConfirmed(bookingToConfirm, 'ABC123', []));

    expect(ticketPdfGenerator.generate).toHaveBeenCalledWith(
      expect.objectContaining({
        reference: 'ABC123',
        ticketNumber: bookingToConfirm.id,
        travellers: bookingToConfirm.travellers,
        bookedAt: bookingToConfirm.createdAt,
      }),
    );
  });

  it('merges the order extras onto the matching segment, in slice-then-segment order', async () => {
    const extras = bookingToConfirm.slices.flatMap((slice) =>
      slice.segments.map(() => ({ originTerminal: '2', destinationTerminal: '4', baggages: [] })),
    );

    await listener.handle(new BookingConfirmed(bookingToConfirm, 'ABC123', extras));

    const [ticket] = ticketPdfGenerator.generate.mock.calls[0] as [
      { slices: Array<{ segments: unknown[] }> },
    ];
    expect(ticket.slices[0].segments[0]).toMatchObject({
      originTerminal: '2',
      destinationTerminal: '4',
    });
  });
});
