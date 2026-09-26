import type { BookingService } from '../../application/booking.service';
import { ExpirePendingBookingsJob } from '../jobs/expire-pending-bookings.job';

describe('ExpirePendingBookingsJob', () => {
  it('asks the service to expire the bookings', async () => {
    const expirePending = jest.fn().mockResolvedValue(2);
    const job = new ExpirePendingBookingsJob({ expirePending } as unknown as BookingService);

    await job.expire();

    expect(expirePending).toHaveBeenCalledTimes(1);
  });
});
