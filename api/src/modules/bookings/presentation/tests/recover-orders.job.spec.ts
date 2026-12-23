import type { OrderRecoveryService } from '../../application/order-recovery.service';
import { RecoverOrdersJob } from '../jobs/recover-orders.job';

describe('RecoverOrdersJob', () => {
  /**
   * What: one tick of the job.
   * Objective: the recovery really runs from the schedule.
   */
  it('asks the service to recover the lost orders', async () => {
    const recover = jest.fn().mockResolvedValue(undefined);
    const job = new RecoverOrdersJob({ recover } as unknown as OrderRecoveryService);

    await job.recover();

    expect(recover).toHaveBeenCalledTimes(1);
  });
});
