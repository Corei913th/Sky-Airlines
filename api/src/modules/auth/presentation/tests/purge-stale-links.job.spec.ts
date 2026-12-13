import type { PasswordLinkService } from '../../application/services/password-link.service';
import { PurgeStaleLinksJob } from '../jobs/purge-stale-links.job';

describe('PurgeStaleLinksJob', () => {
  it('asks the service to purge', async () => {
    const purge = jest.fn().mockResolvedValue(undefined);
    const job = new PurgeStaleLinksJob({ purge } as unknown as PasswordLinkService);

    await job.purge();

    expect(purge).toHaveBeenCalledTimes(1);
  });
});
