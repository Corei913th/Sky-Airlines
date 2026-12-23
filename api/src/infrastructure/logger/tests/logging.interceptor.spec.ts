import { EventEmitter } from 'node:events';
import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of, throwError, timer } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { LoggerService } from '../logger';
import { LoggingInterceptor } from '../interceptors/logging.interceptor';

const request = (overrides: Record<string, unknown> = {}) => ({
  method: 'GET',
  path: '/api/v1/bookings/b1',
  originalUrl: '/api/v1/bookings/b1?token=secret',
  ip: '127.0.0.1',
  user: { id: 'u1' },
  ...overrides,
});

const contextOf = (req: unknown, res: unknown) =>
  ({
    switchToHttp: () => ({ getRequest: () => req, getResponse: () => res }),
  }) as unknown as ExecutionContext;

describe('LoggingInterceptor', () => {
  const logger = { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() };
  const interceptor = new LoggingInterceptor(logger as unknown as LoggerService);
  let response: EventEmitter & { statusCode: number };

  beforeEach(() => {
    jest.resetAllMocks();
    response = Object.assign(new EventEmitter(), { statusCode: 200 });
  });

  const run = async (req: unknown, handler: CallHandler) => {
    await lastValueFrom(interceptor.intercept(contextOf(req, response), handler));
  };

  it('logs one line when the response is sent: method, path, final status, duration and the ids', async () => {
    await run(request(), { handle: () => of('ok') });
    expect(logger.info).not.toHaveBeenCalled();

    response.statusCode = 201;
    response.emit('finish');

    expect(logger.info).toHaveBeenCalledTimes(1);
    expect(logger.info).toHaveBeenCalledWith(
      'GET /api/v1/bookings/b1 201',
      expect.objectContaining({
        correlationId: expect.any(String),
        userId: 'u1',
        ip: '127.0.0.1',
        duration: expect.stringMatching(/^\d+ms$/),
      }),
    );
  });

  it('logs the request when it starts, at debug level, before any answer', async () => {
    let logsWhenHandled = 0;
    await run(request(), {
      handle: () => {
        logsWhenHandled = logger.debug.mock.calls.length;
        return of('ok');
      },
    });

    expect(logsWhenHandled).toBe(1);
    expect(logger.debug).toHaveBeenCalledWith(
      'Incoming Request: GET /api/v1/bookings/b1',
      expect.objectContaining({ correlationId: expect.any(String), userId: 'u1', ip: '127.0.0.1' }),
    );
    expect(logger.info).not.toHaveBeenCalled();
  });

  it('uses the same correlation id for the start and the end of a request', async () => {
    await run(request(), { handle: () => of('ok') });
    response.emit('finish');

    const [, started] = logger.debug.mock.calls[0] as [string, { correlationId: string }];
    const [, ended] = logger.info.mock.calls[0] as [string, { correlationId: string }];
    expect(started.correlationId).toBe(ended.correlationId);
  });

  it('never logs the query string: it can carry a token', async () => {
    await run(request(), { handle: () => of('ok') });
    response.emit('finish');

    expect(JSON.stringify([logger.debug.mock.calls, logger.info.mock.calls])).not.toContain(
      'secret',
    );
  });

  it.each([
    [404, 'warn'],
    [422, 'warn'],
    [500, 'error'],
    [502, 'error'],
  ] as const)('logs a %s as %s', async (status, level) => {
    await run(request(), { handle: () => of('ok') });
    response.statusCode = status;
    response.emit('finish');

    expect(logger[level]).toHaveBeenCalledTimes(1);
    expect(logger.info).not.toHaveBeenCalled();
  });

  it('gives the code that runs the handler the correlation id and the user, even after an async step', async () => {
    let seen: unknown;
    await run(request(), {
      handle: () =>
        timer(1).pipe(
          mergeMap(() => {
            seen = LoggerService.storage.getStore();
            return of('ok');
          }),
        ),
    });

    expect(seen).toEqual({ correlationId: expect.any(String), userId: 'u1' });
  });

  it('gives each request its own correlation id', async () => {
    const ids: string[] = [];
    const handler = {
      handle: () => {
        ids.push(LoggerService.storage.getStore()?.correlationId ?? '');
        return of('ok');
      },
    };

    await run(request(), handler);
    await run(request(), handler);

    expect(new Set(ids).size).toBe(2);
  });

  it('lets an error through, and still logs the request when the response is sent', async () => {
    await expect(
      run(request(), { handle: () => throwError(() => new Error('boom')) }),
    ).rejects.toThrow('boom');
    response.statusCode = 500;
    response.emit('finish');

    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it('logs a request nobody signed in for, without a user', async () => {
    await run(request({ user: undefined }), { handle: () => of('ok') });
    response.emit('finish');

    expect(logger.info).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ userId: undefined }),
    );
  });

  it('leaves /health alone: no context, no line', async () => {
    const seen: unknown[] = [];
    await run(request({ path: '/health', originalUrl: '/health' }), {
      handle: () => {
        seen.push(LoggerService.storage.getStore());
        return of('ok');
      },
    });
    response.emit('finish');

    expect(seen).toEqual([undefined]);
    expect(logger.debug).not.toHaveBeenCalled();
    expect(logger.info).not.toHaveBeenCalled();
  });
});
