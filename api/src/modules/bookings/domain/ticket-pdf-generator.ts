import type { OrderSegmentExtras } from '../../flights/domain/flight-order';
import type { Booking, Traveller } from './booking';

/** One segment of the e-ticket, with what is only known once the supplier's order exists. */
export type TicketSegment = Booking['slices'][number]['segments'][number] &
  Partial<OrderSegmentExtras>;

export type TicketSlice = Omit<Booking['slices'][number], 'segments'> & {
  segments: TicketSegment[];
};

/** What the e-ticket PDF needs; no contact details, they are already in the mail. */
export interface ETicketData {
  /** The airline's booking reference (PNR), also this ticket's file name and barcode/QR content. */
  reference: string;
  /** Stands in for a real ticket number, which the supplier does not give us. */
  ticketNumber: string;
  travellers: Traveller[];
  slices: TicketSlice[];
  bookedAt: Date;
}

/** Draws the e-ticket handed to a passenger: itinerary, boarding QR code and barcode. */
export abstract class TicketPdfGenerator {
  /**
   * Renders one e-ticket covering every traveller and slice of a booking.
   *
   * @param ticket The confirmed booking, as the ticket needs it.
   * @returns {Promise<Buffer>} The PDF file's bytes.
   */
  abstract generate(ticket: ETicketData): Promise<Buffer>;
}
