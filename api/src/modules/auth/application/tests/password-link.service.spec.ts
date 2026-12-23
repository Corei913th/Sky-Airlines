import { BadRequestException } from '@nestjs/common';
import type { EventEmitter2 } from '@nestjs/event-emitter';
import type { HashingService } from '@/infrastructure/security/ports/hashing.service';
import { hashToken } from '@/infrastructure/security/opaque-token';
import type { PasswordLinkRepository } from '../../domain/repositories/password-link.repository';
import { PasswordLinkRequested } from '../../domain/events/password-link-requested.event';
import { PasswordLinkService } from '../services/password-link.service';

describe('PasswordLinkService', () => {
  let links: jest.Mocked<PasswordLinkRepository>;
  let hashing: jest.Mocked<HashingService>;
  let events: jest.Mocked<Pick<EventEmitter2, 'emit'>>;
  let service: PasswordLinkService;

  beforeEach(() => {
    links = { issue: jest.fn().mockResolvedValue(true), complete: jest.fn(), purge: jest.fn() };
    hashing = {
      hash: jest.fn((plain: string) => Promise.resolve(`hashed:${plain}`)),
      compare: jest.fn(),
    };
    events = { emit: jest.fn() };
    service = new PasswordLinkService(links, hashing, events as unknown as EventEmitter2);
  });

  describe('request', () => {
    it('stores only the hash of the token and sends the token in the event', async () => {
      await service.request(' Ada@Example.com ', { firstName: 'Ada' });

      const [email, names, tokenHash, expiresAt] = links.issue.mock.calls[0];
      const [name, event] = events.emit.mock.calls[0] as [string, PasswordLinkRequested];
      expect(email).toBe('ada@example.com');
      expect(names).toEqual({ firstName: 'Ada' });
      expect(name).toBe(PasswordLinkRequested.name);
      expect(event.email).toBe('ada@example.com');
      expect(tokenHash).toBe(hashToken(event.token));
      expect(tokenHash).not.toBe(event.token);
      expect(expiresAt.getTime()).toBeGreaterThan(Date.now());
    });

    it('sends nothing, and still answers normally, when the address has too many live links', async () => {
      links.issue.mockResolvedValue(false);

      await expect(service.request('ada@example.com')).resolves.toBeUndefined();
      expect(events.emit).not.toHaveBeenCalled();
    });

    it('does not emit when the link could not be stored', async () => {
      links.issue.mockRejectedValue(new Error('db down'));

      await expect(service.request('ada@example.com')).rejects.toThrow('db down');
      expect(events.emit).not.toHaveBeenCalled();
    });
  });

  describe('complete', () => {
    it('sets the hashed password for a valid link', async () => {
      links.complete.mockResolvedValue(true);

      await expect(service.complete('token', 'secret-pass-1')).resolves.toBeUndefined();
      expect(links.complete).toHaveBeenCalledWith(hashToken('token'), 'hashed:secret-pass-1');
    });

    it('rejects an unknown, expired or used link', async () => {
      links.complete.mockResolvedValue(false);

      await expect(service.complete('token', 'secret-pass-1')).rejects.toThrow(BadRequestException);
    });
  });

  it('delegates the purge to the repository', async () => {
    await service.purge();

    expect(links.purge).toHaveBeenCalledTimes(1);
  });
});
