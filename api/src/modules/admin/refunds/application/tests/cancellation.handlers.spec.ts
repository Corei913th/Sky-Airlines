import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { FlightSupplier } from '../../../../flights/domain/flight-supplier';
import { CancellationRepository } from '../../domain/cancellation.repository';
import { ConfirmCancellationHandler } from '../commands/confirm-cancellation.handler';
import { QuoteCancellationHandler } from '../commands/quote-cancellation.handler';
import { CancellationReader } from '../queries/cancellation.reader';

describe('Cancellation handlers', () => {
  const cancellations = {
    orderOf: jest.fn(),
    saveQuote: jest.fn(),
    complete: jest.fn(),
    claim: jest.fn(),
    release: jest.fn(),
  };
  const stored = { read: jest.fn() };
  const supplier = {
    getCancellation: jest.fn(),
    quoteCancellation: jest.fn(),
    confirmCancellation: jest.fn(),
  };
  let quote: QuoteCancellationHandler;
  let confirm: ConfirmCancellationHandler;

  beforeEach(async () => {
    jest.resetAllMocks();
    cancellations.claim.mockResolvedValue(true);
    const module = await Test.createTestingModule({
      providers: [
        QuoteCancellationHandler,
        ConfirmCancellationHandler,
        { provide: CancellationRepository, useValue: cancellations },
        { provide: CancellationReader, useValue: stored },
        { provide: FlightSupplier, useValue: supplier },
      ],
    }).compile();
    quote = module.get(QuoteCancellationHandler);
    confirm = module.get(ConfirmCancellationHandler);
  });

  /**
   * Asks a quote for a booking that was never confirmed.
   * Objective: the supplier is not asked about it.
   */
  it('quotes only a confirmed booking', async () => {
    cancellations.orderOf.mockResolvedValue(null);

    await expect(quote.execute('b1', 'admin')).rejects.toThrow(ConflictException);

    expect(supplier.quoteCancellation).not.toHaveBeenCalled();
  });

  /**
   * Confirms a quote that a newer one replaced.
   * Objective: staff never accept an amount that is not the one on screen.
   */
  it('refuses a quote that is out of date', async () => {
    stored.read.mockResolvedValue({ quoteId: 'new', confirmedAt: null });

    await expect(confirm.execute('b1', 'old', 'admin')).rejects.toThrow(ConflictException);

    expect(supplier.confirmCancellation).not.toHaveBeenCalled();
    expect(cancellations.complete).not.toHaveBeenCalled();
  });

  /**
   * Confirms again after the supplier's answer was lost.
   * Objective: the order is cancelled once, and the booking still ends up cancelled.
   */
  it('never confirms twice with the supplier', async () => {
    const done = { id: 'q', confirmedAt: new Date() };
    stored.read.mockResolvedValue({ quoteId: 'q', confirmedAt: null });
    supplier.getCancellation.mockResolvedValue(done);

    await confirm.execute('b1', 'q', 'admin');

    expect(supplier.confirmCancellation).not.toHaveBeenCalled();
    expect(cancellations.complete).toHaveBeenCalledWith('b1', done, 'admin');
  });

  /**
   * The supplier fails while confirming.
   * Objective: the claim is given back, so staff can try again at once.
   */
  it('releases the claim when the airline fails', async () => {
    stored.read.mockResolvedValue({ quoteId: 'q', confirmedAt: null });
    supplier.getCancellation.mockRejectedValue(new Error('timeout'));

    await expect(confirm.execute('b1', 'q', 'admin')).rejects.toThrow('timeout');

    expect(cancellations.release).toHaveBeenCalledWith('b1');
  });
});
