import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { ENV } from '@/config/env';
import { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import { MailLayoutHelper } from '@/infrastructure/mail/ressources/templates/mail-layout.helper';
import { PasswordLinkRequested } from '../../domain/events/password-link-requested.event';

@Injectable()
export class SendPasswordLinkMailListener {
  constructor(private readonly mail: AbstractMailService) {}

  @OnEvent(PasswordLinkRequested.name)
  async handle({ email, token }: PasswordLinkRequested): Promise<void> {
    const link = `${ENV.FRONTEND_URL.split(',')[0].trim()}/set-password?token=${token}`;
    const ignore = 'If you did not ask for this, you can ignore this email.';

    await this.mail.sendMail({
      to: email,
      subject: 'Set your Sky Airlines password',
      text: `Set your password (link valid for 1 hour): ${link}\n\n${ignore}`,
      html: MailLayoutHelper.wrap(
        'Set your password',
        `<p><a href="${link}">Set my password</a> (link valid for 1 hour).</p><p>${ignore}</p>`,
      ),
    });
  }
}
