import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
  type ArgumentsHost,
  type HttpException,
} from '@nestjs/common';
import { ERROR_CODE } from '@sky-airlines/contracts';
import type { LoggerService } from '@/infrastructure/logger/logger';
import { GlobalExceptionFilter } from '../global-exception.filter';

const answerTo = (exception: unknown) => {
  const json = jest.fn();
  const response = { status: jest.fn(() => ({ json })) };
  const host = {
    switchToHttp: () => ({
      getResponse: () => response,
      getRequest: () => ({ method: 'GET', url: '/x' }),
    }),
  } as unknown as ArgumentsHost;
  new GlobalExceptionFilter({ error: jest.fn() } as unknown as LoggerService).catch(
    exception,
    host,
  );
  return (json.mock.calls[0] as [{ data: { code: string; errors?: unknown } }])[0].data;
};

/**
 * What: throws every kind of failure at the filter, including ones nobody planned for.
 * Objective: the web app can always translate an answer, so none may leave without a code.
 */
describe('GlobalExceptionFilter codes', () => {
  /**
   * What: a crash, a thrown string, nothing at all, and errors raised by Express itself.
   * Objective: even garbage gets a code.
   */
  it.each([
    [new Error('boom'), ERROR_CODE.INTERNAL_ERROR],
    ['boom', ERROR_CODE.INTERNAL_ERROR],
    [undefined, ERROR_CODE.INTERNAL_ERROR],
    [Object.assign(new Error('too big'), { status: 413 }), ERROR_CODE.PAYLOAD_TOO_LARGE],
    [Object.assign(new Error('bad encoding'), { status: 415 }), ERROR_CODE.REFUSED],
    [new NotFoundException(), ERROR_CODE.NOT_FOUND],
    [new UnauthorizedException(), ERROR_CODE.UNAUTHENTICATED],
  ])('codes %p', (exception, code) => {
    expect(answerTo(exception).code).toBe(code);
  });

  /**
   * What: a 400 that carries its own code, next to a plain validation 400.
   * Objective: the validation branch must not swallow the precise code.
   */
  it('keeps the code a 400 gave itself, and the field errors of a validation failure', () => {
    const own: HttpException = new BadRequestException({
      message: 'Invalid or expired link',
      data: { code: ERROR_CODE.INVALID_LINK },
    });

    expect(answerTo(own).code).toBe(ERROR_CODE.INVALID_LINK);
    expect(answerTo(new BadRequestException(['email: bad']))).toEqual({
      code: ERROR_CODE.VALIDATION_FAILED,
      errors: ['email: bad'],
    });
  });
});
