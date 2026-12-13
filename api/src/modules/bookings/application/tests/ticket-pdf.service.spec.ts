import { ConflictException, NotFoundException } from '@nestjs/common';
import type { Booking } from '../../domain/booking';
import { BookingStatus } from '../../domain/booking';
import type { BookingService } from '../booking.service';
import { TicketPdfService } from '../ticket-pdf.service';

describe('TicketPdfService', () => {
  const bookings = { get: jest.fn() };
  const storage = { store: jest.fn(), retrieve: jest.fn() };
  const ticketPdfGenerator = { generate: jest.fn() };
  const service = new TicketPdfService(
    bookings as unknown as BookingService,
    storage,
    ticketPdfGenerator,
  );

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('returns the stored PDF for a confirmed booking, keyed by the booking id', async () => {
    bookings.get.mockResolvedValue({
      id: 'b1',
      status: BookingStatus.CONFIRMED,
      reference: 'ABC123',
    });
    storage.retrieve.mockResolvedValue(Buffer.from('%PDF-fake'));

    const pdf = await service.get('u1', 'b1');

    expect(bookings.get).toHaveBeenCalledWith('u1', 'b1');
    expect(storage.retrieve).toHaveBeenCalledWith('tickets/b1.pdf');
    expect(pdf).toEqual(Buffer.from('%PDF-fake'));
    expect(ticketPdfGenerator.generate).not.toHaveBeenCalled();
  });

  it('refuses a booking that is not confirmed yet', async () => {
    bookings.get.mockResolvedValue({
      id: 'b1',
      status: BookingStatus.PENDING,
      reference: null,
    });

    await expect(service.get('u1', 'b1')).rejects.toThrow(ConflictException);
    expect(storage.retrieve).not.toHaveBeenCalled();
  });

  it("lets a missing or someone else's booking 404 through unchanged", async () => {
    bookings.get.mockRejectedValue(new NotFoundException('Booking not found'));

    await expect(service.get('u1', 'b1')).rejects.toThrow(NotFoundException);
  });

  it('rebuilds and stores the ticket when it was confirmed but never persisted', async () => {
    const booking = {
      id: 'b1',
      status: BookingStatus.CONFIRMED,
      reference: 'ABC123',
      travellers: ['traveller'],
      slices: ['slice'],
      createdAt: new Date('2030-01-01'),
    } as unknown as Booking;
    bookings.get.mockResolvedValue(booking);
    storage.retrieve.mockRejectedValue(new Error('ENOENT'));
    ticketPdfGenerator.generate.mockResolvedValue(Buffer.from('%PDF-rebuilt'));

    const pdf = await service.get('u1', 'b1');

    expect(ticketPdfGenerator.generate).toHaveBeenCalledWith({
      reference: 'ABC123',
      ticketNumber: 'b1',
      travellers: booking.travellers,
      slices: booking.slices,
      bookedAt: booking.createdAt,
    });
    expect(storage.store).toHaveBeenCalledWith('tickets/b1.pdf', Buffer.from('%PDF-rebuilt'));
    expect(pdf).toEqual(Buffer.from('%PDF-rebuilt'));
  });
});
