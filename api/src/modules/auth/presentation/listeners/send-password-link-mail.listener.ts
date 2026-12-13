import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { frontendUrl } from '@/config/frontend-url';
import { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import { MailLayoutHelper } from '@/infrastructure/mail/ressources/templates/mail-layout.helper';
import { PasswordLinkRequested } from '../../domain/events/password-link-requested.event';

@Injectable()
export class SendPasswordLinkMailListener {
  constructor(private readonly mail: AbstractMailService) {}

  @OnEvent(PasswordLinkRequested.name)
  async handle({ email, token }: PasswordLinkRequested): Promise<void> {
    const link = `${frontendUrl('/set-password')}?token=${token}`;
    const ignore =
      "Si vous n'êtes pas à l'origine de cette demande, ignorez simplement ce message.";

    await this.mail.sendMail({
      to: email,
      subject: 'Définissez votre mot de passe Sky Airlines',
      text: `Définissez votre mot de passe (lien valable 1 heure) : ${link}\n\n${ignore}`,
      html: MailLayoutHelper.wrap(
        'Définissez votre mot de passe',
        `<p>Cliquez sur le bouton pour choisir votre mot de passe. Ce lien est valable 1 heure.</p>${MailLayoutHelper.button('Définir mon mot de passe', link)}<p style="font-size: 14px; word-break: break-all;">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br>${link}</p><p>${ignore}</p>`,
      ),
    });
  }
}
