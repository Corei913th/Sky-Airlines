import { LoggerService } from '../logger';

describe('LoggerService', () => {
  // Every pino transport adds an `exit` listener: Node warns above 10 (MaxListenersExceededWarning).
  it('shares one pino instance, so creating many loggers adds at most one exit listener', () => {
    const before = process.listenerCount('exit');

    for (let i = 0; i < 15; i++) new LoggerService(`Consumer${i}`);

    expect(process.listenerCount('exit') - before).toBeLessThanOrEqual(1);
  });
});
