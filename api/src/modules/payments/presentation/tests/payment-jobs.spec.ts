import type { PaidBookingService } from '../../application/paid-booking.service';
import type { PaymentReconciliationService } from '../../application/payment-reconciliation.service';
import { ConfirmPaidBookingsJob } from '../jobs/confirm-paid-bookings.job';
import { ReconcilePaymentsJob } from '../jobs/reconcile-payments.job';

// A run that takes longer than the interval must not be started a second time.
const slowRun = () => {
  let finish = () => {};
  const run = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  return { run, finish: () => finish() };
};

describe('ReconcilePaymentsJob', () => {
  it('asks the service to reconcile', async () => {
    const reconcile = jest.fn().mockResolvedValue(undefined);
    const job = new ReconcilePaymentsJob({ reconcile } as unknown as PaymentReconciliationService);

    await job.reconcile();

    expect(reconcile).toHaveBeenCalledTimes(1);
  });

  it('does not start a run while the previous one is still going, and starts again after it', async () => {
    const { run, finish } = slowRun();
    const job = new ReconcilePaymentsJob({
      reconcile: run,
    } as unknown as PaymentReconciliationService);

    const first = job.reconcile();
    await job.reconcile();
    expect(run).toHaveBeenCalledTimes(1);

    finish();
    await first;
    const second = job.reconcile();
    expect(run).toHaveBeenCalledTimes(2);
    finish();
    await second;
  });

  it('is free to run again after a run that failed', async () => {
    const reconcile = jest
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValue(undefined);
    const job = new ReconcilePaymentsJob({ reconcile } as unknown as PaymentReconciliationService);

    await expect(job.reconcile()).rejects.toThrow('boom');
    await job.reconcile();

    expect(reconcile).toHaveBeenCalledTimes(2);
  });
});

describe('ConfirmPaidBookingsJob', () => {
  it('asks the service to confirm the paid bookings that were left', async () => {
    const confirmAll = jest.fn().mockResolvedValue(undefined);
    const job = new ConfirmPaidBookingsJob({ confirmAll } as unknown as PaidBookingService);

    await job.catchUp();

    expect(confirmAll).toHaveBeenCalledTimes(1);
  });

  it('does not start a run while the previous one is still going', async () => {
    const { run, finish } = slowRun();
    const job = new ConfirmPaidBookingsJob({ confirmAll: run } as unknown as PaidBookingService);

    const first = job.catchUp();
    await job.catchUp();
    expect(run).toHaveBeenCalledTimes(1);

    finish();
    await first;
  });
});
