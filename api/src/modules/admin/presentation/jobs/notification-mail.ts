import { type AdminNotification, NotificationType } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { MailLayoutHelper } from '@/infrastructure/mail/ressources/templates/mail-layout.helper';

const LABELS: Record<NotificationType, string> = {
  [NotificationType.PAID]: 'Paiement reçu',
  [NotificationType.CANCELLED]: 'Billet annulé',
  [NotificationType.REFUNDED]: 'Remboursement',
  [NotificationType.CASE]: 'À traiter',
};

/** The French digest of what happened since the last one, as plain text and HTML. */
export function buildNotificationMail(events: AdminNotification[]) {
  const subject = `Sky Airlines : nouvelles notifications (${events.length})`;
  const link = `${ENV.ADMIN_URL}/notifications`;
  const lines = events.map(({ type, reference, bookingId, amount }) => {
    const booking = reference ?? bookingId.slice(0, 8).toUpperCase();
    return `${LABELS[type]} · ${booking}${amount ? ` · ${amount.amount} ${amount.currency}` : ''}`;
  });

  return {
    subject,
    text: [...lines, link].join('\n'),
    html: MailLayoutHelper.wrap(
      subject,
      MailLayoutHelper.paragraphs(lines) + MailLayoutHelper.button('Ouvrir', link),
    ),
  };
}
