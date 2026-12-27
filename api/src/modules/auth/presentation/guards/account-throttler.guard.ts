import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

// Counts sign-in attempts per account, whatever address they come from; the route's `@Throttle` sets the limit.
@Injectable()
export class AccountThrottlerGuard extends ThrottlerGuard {
  protected override getTracker(request: Record<string, unknown>): Promise<string> {
    const { email } = (request['body'] ?? {}) as { email?: unknown };
    // passport-local would read a missing e-mail from the query string, and nothing would count that account.
    if (typeof email !== 'string' || !email) return Promise.reject(new UnauthorizedException());
    return Promise.resolve(`account:${email.trim().toLowerCase()}`);
  }
}
