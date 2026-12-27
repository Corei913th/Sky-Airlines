import { BadGatewayException, ServiceUnavailableException } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { ENV } from '@/config/env';
import type { LoggerService } from '@/infrastructure/logger/logger';
import { MercyPayClient } from '../mercypay/mercypay.client';

const failure = (status?: number) =>
  Object.assign(new AxiosError('failed'), status ? { response: { status, data: {} } } : {});

describe('MercyPayClient', () => {
  const client = new MercyPayClient({ warn: jest.fn() } as unknown as LoggerService);
  const post = jest.spyOn(axios, 'post');

  beforeEach(() => {
    post.mockReset();
    ENV.MERCYPAY_SECRET_KEY = 'mp_sandbox_test';
  });

  /**
   * A charge that times out, then answers.
   * Objective: asked again under the same key, so the payment gets its name back and no second one exists.
   */
  it('asks once more, with the same key, when the outcome is unknown', async () => {
    post
      .mockRejectedValueOnce(failure())
      .mockResolvedValueOnce({ data: { data: { id: 'pay_1' } } });

    await expect(client.post('/payments', {}, 'att_1')).resolves.toEqual({ data: { id: 'pay_1' } });

    expect(post.mock.calls.map((call) => call[2]?.headers?.['Idempotency-Key'])).toEqual([
      'att_1',
      'att_1',
    ]);
  });

  /**
   * A provider down twice, then a refused key.
   * Objective: the first stays unknown; the second says nothing was done, and is not retried.
   */
  it('tells an unknown outcome from a request that was never accepted', async () => {
    post.mockRejectedValue(failure(503));
    await expect(client.post('/payments', {}, 'att_1')).rejects.toThrow(BadGatewayException);
    expect(post).toHaveBeenCalledTimes(2);

    post.mockReset().mockRejectedValue(failure(401));
    await expect(client.post('/payments', {}, 'att_2')).rejects.toThrow(
      ServiceUnavailableException,
    );
    expect(post).toHaveBeenCalledTimes(1);
  });
});
