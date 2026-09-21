import { UnauthorizedException } from '@nestjs/common';
import type { AuthService } from '../../application/services/auth.service';
import { LocalStrategy } from '../strategies/local.strategy';

describe('LocalStrategy', () => {
  const validateCredentials = jest.fn();
  const strategy = new LocalStrategy({ validateCredentials } as unknown as AuthService);

  it.each([
    [{ a: 1 }, 'secret'],
    ['ada@example.com', ['secret']],
    [undefined, undefined],
  ])('rejects non-string credentials (%p, %p) without reaching the service', async (email, pw) => {
    await expect(strategy.validate(email, pw)).rejects.toThrow(UnauthorizedException);
    expect(validateCredentials).not.toHaveBeenCalled();
  });

  it('delegates string credentials to the service', async () => {
    validateCredentials.mockResolvedValue('user');

    await expect(strategy.validate('ada@example.com', 'secret')).resolves.toBe('user');
    expect(validateCredentials).toHaveBeenCalledWith('ada@example.com', 'secret');
  });
});
