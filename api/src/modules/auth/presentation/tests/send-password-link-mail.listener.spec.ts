import type { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import { PasswordLinkRequested } from '../../domain/events/password-link-requested.event';
import { SendPasswordLinkMailListener } from '../listeners/send-password-link-mail.listener';

describe('SendPasswordLinkMailListener', () => {
  it('mails the link containing the token to the requested address', async () => {
    const sendMail = jest.fn();
    const listener = new SendPasswordLinkMailListener({
      sendMail,
    } as unknown as AbstractMailService);

    await listener.handle(new PasswordLinkRequested('ada@example.com', 'the-token'));

    const mail = sendMail.mock.calls[0][0] as { to: string; text: string; html: string };
    expect(mail.to).toBe('ada@example.com');
    expect(mail.text).toContain('/set-password?token=the-token');
    expect(mail.html).toContain('/set-password?token=the-token');
  });
});
