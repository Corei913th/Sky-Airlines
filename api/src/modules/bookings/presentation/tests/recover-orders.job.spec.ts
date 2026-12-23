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

  /**
   * What: a tick while the previous run is still waiting, then one after it failed.
   * Objective: runs never pile up, and one failure does not stop the job for good.
   */
  it('skips a tick while running and recovers again after a failure', async () => {
    let fail = (_error: Error) => {};
    const recover = jest
      .fn()
      .mockReturnValueOnce(new Promise((_resolve, reject) => (fail = reject)))
      .mockResolvedValue(undefined);
    const job = new RecoverOrdersJob({ recover } as unknown as OrderRecoveryService);

    const first = job.recover();
    await job.recover();
    expect(recover).toHaveBeenCalledTimes(1);

    fail(new Error('database down'));
    await expect(first).rejects.toThrow('database down');
    await job.recover();
    expect(recover).toHaveBeenCalledTimes(2);
  });
});
