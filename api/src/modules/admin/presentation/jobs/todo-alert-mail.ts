import { type AdminTodo, TodoCase } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { MailLayoutHelper } from '@/infrastructure/mail/ressources/templates/mail-layout.helper';

const PROBLEM: Record<TodoCase, string> = {
  [TodoCase.PAID_ORDER_FAILED]: 'Payée, mais le billet a échoué',
  [TodoCase.PAID_BOOKING_CLOSED]: 'Payée après annulation ou expiration',
  [TodoCase.PAID_TWICE]: 'Payée deux fois',
  [TodoCase.ORDER_UNKNOWN]: 'Commande du billet au sort inconnu',
  [TodoCase.PAID_NOT_CONFIRMED]: 'Payée, billet toujours pas émis',
  [TodoCase.PAYMENT_STUCK]: 'Paiement bloqué',
};

/** The French mail telling the admins that a booking needs a person, as plain text and HTML. */
export function buildTodoAlertMail(todo: AdminTodo) {
  const reference = todo.reference ?? todo.bookingId.slice(0, 8).toUpperCase();
  const subject = `À traiter : ${PROBLEM[todo.case]} (${reference})`;
  const link = `${ENV.ADMIN_URL}/bookings/${todo.bookingId}`;
  const lines = [
    `Réservation : ${reference}`,
    `Client : ${todo.customer.name} <${todo.customer.email}>`,
    `Montant : ${todo.total.amount} ${todo.total.currency}`,
  ];

  return {
    subject,
    text: [...lines, link].join('\n'),
    html: MailLayoutHelper.wrap(
      subject,
      MailLayoutHelper.paragraphs(lines) + MailLayoutHelper.button('Ouvrir la réservation', link),
    ),
  };
}
